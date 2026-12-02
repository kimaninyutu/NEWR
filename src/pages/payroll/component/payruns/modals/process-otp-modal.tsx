import { useState } from "react";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { apiError } from "@/api/hooks/api-error";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import OtpInput from "@/components/shared/otp-input";
import { useModal } from "@/utils/hooks/useModal";
import type {
  PayrollFunding,
  PayrollProcessedRun,
  PayrollRun,
} from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../../common/format-money";
import { MutationAlert } from "../../../common/mutation-alert";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { isProcessedRun } from "../process/process-view";

interface ProcessOtpModalProps {
  runId: string;
  /** From "Process: start"; the emailed code confirms it. */
  confirmToken: string;
  /** What "Process: start" priced: the debit the code authorizes and how long its rates stay locked. */
  funding: PayrollFunding;
  onProcessed: (run: PayrollProcessedRun) => void;
  /** The rates or the token expired: the run must be reviewed again. */
  onExpired: (reason: string) => void;
}

const DIGIT_COUNT = 6;

/** 410: the locked rates expired. 429: three wrong codes expired the token. */
const needsNewReview = (failure: unknown) =>
  axios.isAxiosError(failure) &&
  (failure.response?.status === 410 || failure.response?.status === 429);

export const ProcessOtpModal = ({
  runId,
  confirmToken,
  funding,
  onProcessed,
  onExpired,
}: ProcessOtpModalProps) => {
  const { closeModal } = useModal();
  const payroll = usePayrollApi();
  const confirming = useGuardedMutation();
  const resending = useGuardedMutation();
  const checking = useGuardedMutation();
  const [digits, setDigits] = useState<string[]>(Array(DIGIT_COUNT).fill(""));
  const [touched, setTouched] = useState(false);
  const [resent, setResent] = useState("");
  const [stillSending, setStillSending] = useState(false);

  const runPath = `runs/${encodeURIComponent(runId)}`;
  const processPath = `${runPath}/process`;
  const code = digits.join("");
  const incomplete = code.length !== DIGIT_COUNT;

  const submit = () => {
    setTouched(true);
    if (incomplete) return;
    void confirming.run(
      () =>
        payroll
          .post<{ run: PayrollProcessedRun }>(`${processPath}/confirm`, {
            confirm_token: confirmToken,
            code,
          })
          .catch((failure: unknown) => {
            if (!needsNewReview(failure)) throw failure;
            closeModal();
            onExpired(apiError(failure));
            return null;
          }),
      (response) => {
        if (response) finish(response.data.data.run);
      },
    );
  };

  const finish = (run: PayrollProcessedRun) => {
    closeModal();
    onProcessed(run);
  };

  /**
   * After a confirm whose outcome is unknown (a timeout): the run shows
   * whether the payouts went out. A run still `processing` is sending them, so
   * the result waits; once it has one, show it; if it never started, the code
   * can be entered again.
   */
  const checkStatus = () =>
    void checking.run(
      () => payroll.read<{ run: PayrollRun }>(runPath),
      ({ data }) => {
        const { run } = data.data;
        setStillSending(run.status === "processing");
        if (run.status === "processing") return;
        if (isProcessedRun(run)) finish(run);
        else confirming.reset();
      },
    );

  const resend = () => {
    setResent("");
    void resending.run(
      () => payroll.post(`${processPath}/resend-otp`, { confirm_token: confirmToken }),
      ({ data }) => setResent(data.message),
    );
  };

  const error = resending.error || checking.error;
  const total = formatMoney(Number(funding.total_debit), funding.currency, 2);

  return (
    <section className="w-[calc(100vw-32px)] max-w-[402px] rounded-sm bg-white p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="body-lg-semibold text-[#1D1A27]">Transaction OTP</h2>
        <button type="button" aria-label="Close" onClick={closeModal}>
          <CloseIcon />
        </button>
      </div>

      <p className="mt-4 body-sm text-[#363146]">
        Please enter the OTP code sent to your email to verify and complete this
        transaction. The code is valid for a short time.
      </p>
      <p className="mt-3 body-sm-semibold text-[#1D1A27]">
        You are authorizing {total} from your {funding.currency} wallet. The rates are locked
        until {format(parseISO(funding.locked_until), "h:mm a")}.
      </p>

      <div className="mt-8 space-y-3">
        <label className="block body-xs-semibold text-[#1D1A27]">
          Enter 6-digit code
        </label>
        <OtpInput
          digits={digits}
          onChange={setDigits}
          digitCount={DIGIT_COUNT}
          hasError={touched && incomplete}
        />
        {touched && incomplete && (
          <p className="body-xs text-[#F04C4C]">
            Verification code is required
          </p>
        )}
      </div>

      <div className="mt-4">
        <MutationAlert
          error={confirming.error}
          uncertain={confirming.uncertain}
          onRefreshStatus={checkStatus}
        />
      </div>
      {error && (
        <p role="alert" className="mt-4 body-sm text-(--color-text-error)">
          {error}
        </p>
      )}
      {resent && <p className="mt-4 body-sm text-[#078900]">{resent}</p>}
      {stillSending && (
        <p role="status" className="mt-4 body-sm text-[#363146]">
          Your pay run is still sending payouts. Check the status again in a moment.
        </p>
      )}

      <p className="mt-6 text-center body-sm text-[#363146]">
        Didn&rsquo;t receive the code?{" "}
        <button
          type="button"
          disabled={resending.busy}
          onClick={resend}
          className="body-sm-semibold text-[#3C329D] disabled:opacity-50">
          Resend code
        </button>
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button color="WHITE" size="SMALL" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL" className="flex-1" disabled={confirming.busy} onClick={submit}>
          Process Pay Run
        </Button>
      </div>
    </section>
  );
};
