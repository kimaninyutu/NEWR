import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { format, parseISO } from "date-fns";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import type { BusinessReader } from "@/api/hooks/use-business-read";
import { useBusinessRead } from "@/api/hooks/use-business-read";
import { payrollService } from "@/api/services/payroll.service";
import { BackArrowIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import type {
  PayrollProcessedRun,
  PayrollProcessStart,
  PayrollQuote,
  PayrollRun,
  PayrollRunItem,
  PayrollScheduleDetail,
} from "@/utils/lib/types/payroll.types";
import { ActionFooter } from "../../../common/action-footer";
import { MutationAlert, RefreshStatusButton } from "../../../common/mutation-alert";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { usePayrollRead } from "../../../common/use-payroll-read";
import { editSchedulePath, payrollRoutes, payRunsTabState } from "../../../routes";
import { ConfirmActionModal } from "../components/confirm-action-modal";
import { AddAdjustmentModal } from "../modals/add-adjustment-modal";
import { PayrunStatusModal } from "../modals/payrun-status-modal";
import { ProcessOtpModal } from "../modals/process-otp-modal";
import { PayrunSuccess } from "../success/payrun-success";
import { FxRatesCard } from "./fx-rates-card";
import { PayrunEmployeeTable } from "./payrun-employee-table";
import { PayrunReview } from "./payrun-review";
import { PayrunStatCards } from "./payrun-stat-cards";
import { formatMoney } from "../../../common/format-money";
import { ProcessPayRunShimmer } from "./process-pay-run-shimmer";
import { sameDebit, toPayrunRows } from "./process-view";
import { RunBlockedCard, RunBlockedNotice } from "./run-blocked-card";

/**
 * Quoting is a POST but changes nothing the business sees: it prices the run
 * and locks rates for 15 minutes. It is read like any other resource, and
 * re-read for fresh rates.
 */
const quoteRun: BusinessReader = (resource, businessId) =>
  payrollService.post(resource, undefined, businessId);

type Stage = "details" | "review";

const day = (value: string) => parseISO(value);

/**
 * Process Pay Run at `/payroll/pay-runs/:scheduleId/process`: the schedule's
 * open run priced by a quote, a review whose submission emails a code, and
 * the success screen once the code is confirmed.
 */
export const ProcessPayRun = () => {
  const navigate = useNavigate();
  const { openModal } = useModal();
  const payroll = usePayrollApi();
  const { scheduleId = "" } = useParams();
  const scheduleRead = usePayrollRead<{ schedule: PayrollScheduleDetail }>(
    `schedules/${encodeURIComponent(scheduleId)}`,
  );
  const schedule = scheduleRead.data?.schedule;
  const runPath = schedule?.next_run
    ? `runs/${encodeURIComponent(schedule.next_run.run_id)}`
    : null;
  const runRead = usePayrollRead<{ run: PayrollRun }>(runPath);
  const quoteRead = useBusinessRead<PayrollQuote>(quoteRun, runPath && `${runPath}/quote`);
  const including = useGuardedMutation();
  const processing = useGuardedMutation();
  const [stage, setStage] = useState<Stage>("details");
  const [authorized, setAuthorized] = useState(false);
  /** Why the business must review again: the rates expired or the total changed. */
  const [reviewAgain, setReviewAgain] = useState("");
  const [processed, setProcessed] = useState<PayrollProcessedRun>();
  // The price on screen: the last quote, kept while fresh rates load, or what
  // processing priced when that differed from the review.
  const [quote, setQuote] = useState<PayrollQuote>();
  const [lastRead, setLastRead] = useState<PayrollQuote>();
  if (quoteRead.data && quoteRead.data !== lastRead) {
    setLastRead(quoteRead.data);
    setQuote(quoteRead.data);
  }

  const backToPayRuns = () => navigate(payrollRoutes.home, { state: payRunsTabState });

  /** Skips and adjustments change the run: read it and price it again. */
  const repriceRun = () => {
    runRead.reload();
    quoteRead.reload();
  };

  /** After a write with an unknown outcome: read the latest state so it can be tried again. */
  const refreshStatus = () => {
    including.reset();
    processing.reset();
    repriceRun();
  };

  const editPayRun = () => navigate(editSchedulePath(scheduleId));
  const readAgain = () => {
    scheduleRead.reload();
    repriceRun();
  };

  // Without the schedule or run there is nothing to show, and nothing Edit
  // Pay Run can fix. A refused quote is about the run itself (e.g. an
  // employee with no net pay), so the run stays on screen to fix it.
  const failedRead = [scheduleRead, runRead].find((read) => read.error);
  if (failedRead?.error) {
    return (
      <RunBlockedCard
        reason={failedRead.error}
        onBack={backToPayRuns}
        onRetry={failedRead.retryable ? readAgain : undefined}
      />
    );
  }
  if (processed && schedule) {
    return <PayrunSuccess run={processed} scheduleName={schedule.name} onClose={backToPayRuns} />;
  }
  if (schedule && !schedule.next_run) {
    return (
      <RunBlockedCard
        reason="This schedule has no pay run to process yet. Add employees and a wallet in Edit Pay Run."
        onBack={backToPayRuns}
        onEditPayRun={editPayRun}
      />
    );
  }
  const run = runRead.data?.run;
  const quoteError = quoteRead.error;
  const priced = quoteError ? undefined : quote;
  if (!schedule || !run || (!priced && !quoteError))
    return <ProcessPayRunShimmer onBack={backToPayRuns} />;

  const itemPath = (item: PayrollRunItem) =>
    `${runPath}/items/${encodeURIComponent(item.item_id)}`;

  const showStage = (next: Stage) => {
    setStage(next);
    window.scrollTo({ top: 0 });
  };

  const addAdjustment = (hireId: string) =>
    openModal(
      <AddAdjustmentModal
        scheduleId={scheduleId}
        hireId={hireId}
        onAdded={repriceRun}
      />,
    );

  const skipEmployee = (item: PayrollRunItem) => {
    const name = item.employee?.full_name ?? item.employee?.email ?? "this employee";
    openModal(
      <ConfirmActionModal
        title="Skip Employee"
        message={`Are you sure you want to skip ${name} in this pay run?`}
        confirmLabel="Skip Employee"
        onConfirm={() =>
          payroll.post(`${itemPath(item)}/skip`, {}).then(() => {
            repriceRun();
            openModal(
              <PayrunStatusModal
                title="Employee Skipped"
                message={`${name} has been skipped for this pay run.`}
              />,
            );
          })
        }
      />,
    );
  };

  const includeEmployee = (item: PayrollRunItem) =>
    void including.run(() => payroll.post(`${itemPath(item)}/unskip`, {}), repriceRun);

  /**
   * Processing prices the run again: the rates may have been re-locked, or
   * someone changed the run. The code authorizes that price, so a total that
   * differs from the reviewed one goes back to the business to authorize.
   */
  const askToAuthorize = (reviewed: PayrollQuote, started: PayrollProcessStart) => {
    const inWallet = (amount: string) => formatMoney(Number(amount), started.funding.currency, 2);
    setQuote(started);
    setAuthorized(false);
    setReviewAgain(
      `The total changed from ${inWallet(reviewed.funding.total_debit)} to ${inWallet(started.funding.total_debit)} since you reviewed it. Check the figures and authorize the new total.`,
    );
    runRead.reload();
  };

  const submit = (reviewed: PayrollQuote) => {
    setReviewAgain("");
    void processing.run(
      () => payroll.post<PayrollProcessStart>(`${runPath}/process`, undefined),
      ({ data }) => {
        const started = data.data;
        if (!sameDebit(reviewed.funding, started.funding)) return askToAuthorize(reviewed, started);
        openModal(
          <ProcessOtpModal
            runId={run.run_id}
            confirmToken={started.confirm_token}
            funding={started.funding}
            onProcessed={setProcessed}
            onExpired={(reason) => {
              setReviewAgain(reason);
              quoteRead.reload();
            }}
          />,
        );
      },
    );
  };

  const isDetails = stage === "details";
  const toReview = (
    <ActionFooter
      onBack={backToPayRuns}
      primaryLabel="Review and Submit"
      primaryDisabled={!priced}
      onPrimary={() => showStage("review")}
    />
  );
  const payDate = format(day(run.pay_date), "EEE MMM d");

  return (
    <section className="space-y-6 py-6">
      <header className="space-y-2">
        <div className="flex items-center gap-4">
          {isDetails && (
            <button type="button" aria-label="Back to pay runs" onClick={backToPayRuns}>
              <BackArrowIcon />
            </button>
          )}
          <h1 className="body-lg-semibold text-[#1D1A27]">{schedule.name}</h1>
        </div>
        <p className={`body-xs text-[#363146] ${isDetails ? "pl-10" : ""}`}>
          {format(day(run.period_start), "MMM d")} to {format(day(run.period_end), "MMM d, yyyy")}{" "}
          &middot; Pay date {payDate}
        </p>
      </header>

      <PayrunStatCards run={run} fxFees={priced?.funding.fx_fees} />

      {isDetails || !priced ? (
        <>
          <MutationAlert
            error={including.error}
            uncertain={including.uncertain}
            onRefreshStatus={refreshStatus}
          />
          <PayrunEmployeeTable
            rows={toPayrunRows(run.items, priced)}
            walletCurrency={priced?.funding.currency ?? run.currency}
            payDate={payDate}
            onAddAdjustment={addAdjustment}
            onSkip={skipEmployee}
            onInclude={includeEmployee}
          />
          {priced ? (
            <FxRatesCard
              quote={priced}
              refreshing={quoteRead.loading}
              onRefreshRates={quoteRead.reload}
              footer={toReview}
            />
          ) : (
            <div className="space-y-6">
              <RunBlockedNotice
                reason={quoteError ?? "This pay run could not be priced."}
                onBack={backToPayRuns}
                onRetry={quoteRead.retryable ? quoteRead.reload : undefined}
                onEditPayRun={quoteRead.retryable ? undefined : editPayRun}
              />
              {toReview}
            </div>
          )}
        </>
      ) : (
        <>
          <PayrunReview
            quote={priced}
            authorized={authorized}
            onAuthorizedChange={setAuthorized}
          />
          <div className="py-6">
            <ActionFooter
              onBack={() => showStage("details")}
              primaryLabel="Submit Payrun"
              primaryDisabled={!authorized || processing.busy || quoteRead.loading}
              error={reviewAgain || processing.error}
              errorAction={
                processing.uncertain && <RefreshStatusButton onClick={refreshStatus} />
              }
              onPrimary={() => submit(priced)}
            />
          </div>
        </>
      )}
    </section>
  );
};
