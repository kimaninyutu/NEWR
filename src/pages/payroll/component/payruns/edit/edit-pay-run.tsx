import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import { BackArrowIcon } from "@/components/shared/icons";
import { ReadError } from "@/components/shared/read-error";
import { useModal } from "@/utils/hooks/useModal";
import type {
  PayrollRun,
  PayrollRunItem,
  PayrollScheduleDetail,
} from "@/utils/lib/types/payroll.types";
import { MutationAlert } from "../../../common/mutation-alert";
import { PayrollLoading } from "../../../common/payroll-loading";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { usePayrollRead } from "../../../common/use-payroll-read";
import { payrollRoutes, payRunsTabState } from "../../../routes";
import type { Employee } from "../data";
import { ConfirmActionModal } from "../components/confirm-action-modal";
import { EmployeeTable } from "../components/employee-table";
import { EmployeeToolbar } from "../components/employee-toolbar";
import { ScheduleSummaryCard } from "../components/schedule-summary-card";
import { AddScheduleEmployeesModal } from "../modals/add-schedule-employees-modal";
import { ChangeWalletModal } from "../modals/change-wallet-modal";
import { EmployeePayDetailModal } from "../modals/employee-pay-detail-modal";
import { PayrunStatusModal } from "../modals/payrun-status-modal";
import { ScheduleFormModal } from "../modals/schedule-form-modal";
import {
  toEmployeeRow,
  toScheduleSummary,
  toUnpricedEmployeeRow,
} from "../schedule-view";
import { EmployeeRowMenu } from "./employee-row-menu";
import { ScheduleWalletCard } from "./schedule-wallet-card";

const SecondaryAction = ({ onClick, children }: { onClick: () => void; children: string }) => (
  <button
    type="button"
    onClick={onClick}
    className="h-fit rounded bg-[#EEEEF4] px-2.5 py-1.5 text-[11px] text-[#1D1A27]">
    {children}
  </button>
);

/** Standalone screen at `/payroll/pay-runs/:scheduleId/edit`. */
export const EditPayRun = () => {
  const navigate = useNavigate();
  const { openModal } = useModal();
  const payroll = usePayrollApi();
  const { scheduleId = "" } = useParams();
  const schedulePath = `schedules/${encodeURIComponent(scheduleId)}`;
  const scheduleRead = usePayrollRead<{ schedule: PayrollScheduleDetail }>(schedulePath);
  const schedule = scheduleRead.data?.schedule;
  const runId = schedule?.next_run?.run_id;
  // The open run prices each employee; an incomplete schedule has none yet.
  const runRead = usePayrollRead<{ run: PayrollRun }>(
    runId ? `runs/${encodeURIComponent(runId)}` : null,
  );
  const [search, setSearch] = useState("");
  const including = useGuardedMutation();
  const [rowMenu, setRowMenu] = useState<{
    employee: Employee;
    rect: DOMRect;
  } | null>(null);

  const backToPayRuns = () => navigate(payrollRoutes.home, { state: payRunsTabState });

  const reload = () => {
    scheduleRead.reload();
    runRead.reload();
  };

  /** After an include with an unknown outcome: read the latest state so it can be tried again. */
  const refreshStatus = () => {
    including.reset();
    reload();
  };

  const itemPath = (run: PayrollRun, item: PayrollRunItem) =>
    `runs/${encodeURIComponent(run.run_id)}/items/${encodeURIComponent(item.item_id)}`;

  const error = scheduleRead.error ?? runRead.error;
  if (error) return <ReadError error={error} onRetry={reload} />;
  if (!schedule || runRead.loading) return <PayrollLoading label="Loading pay run" />;

  const run = runRead.data?.run;
  const employees = run
    ? run.items.map(toEmployeeRow)
    : schedule.employees.map((employee) =>
        toUnpricedEmployeeRow(employee, schedule.currency ?? ""),
      );
  const shownEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase()),
  );

  const openEditSchedule = () =>
    openModal(<ScheduleFormModal schedule={schedule} onSaved={reload} />);

  const openAddEmployee = () =>
    openModal(
      <AddScheduleEmployeesModal
        scheduleId={scheduleId}
        existingIds={schedule.employees.map(({ hire_id }) => hire_id)}
        onAdded={reload}
      />,
    );

  const openChangeWallet = () =>
    openModal(
      <ChangeWalletModal
        selectedWalletId={schedule.wallet?.account_id ?? ""}
        onConfirm={(walletId) =>
          payroll.patch(schedulePath, { wallet_account_id: walletId }).then(reload)
        }
      />,
    );

  const openDeleteFlow = () =>
    openModal(
      <ConfirmActionModal
        title="Delete Pay Run Schedule"
        message="Are you sure you want to delete this pay run schedule?"
        confirmLabel="Delete Schedule"
        onConfirm={() =>
          payroll.remove(schedulePath).then(() => {
            backToPayRuns();
            openModal(
              <PayrunStatusModal
                title="Schedule Deleted"
                message={`You have successfully deleted the ${schedule.name} pay run schedule.`}
              />,
            );
          })
        }
      />,
    );

  /** The employee's item on the open run; rows without one offer no run actions. */
  const runItem = (employee: Employee) =>
    run?.items.find(({ item_id }) => item_id === employee.itemId);

  const openAdjustments = (employee: Employee) => {
    const item = runItem(employee);
    if (!run || !item || !employee.hireId) return;
    openModal(
      <EmployeePayDetailModal
        scheduleId={scheduleId}
        runId={run.run_id}
        hireId={employee.hireId}
        item={item}
        onChanged={runRead.reload}
      />,
    );
  };

  const skipEmployee = (employee: Employee) => {
    const item = runItem(employee);
    if (!run || !item) return;
    openModal(
      <ConfirmActionModal
        title="Skip Employee"
        message={`Are you sure you want to skip ${employee.name} in this pay run?`}
        confirmLabel="Skip Employee"
        onConfirm={() =>
          payroll.post(`${itemPath(run, item)}/skip`, {}).then(() => {
            runRead.reload();
            openModal(
              <PayrunStatusModal
                title="Employee Skipped"
                message={`${employee.name} has been skipped for this pay run.`}
              />,
            );
          })
        }
      />,
    );
  };

  // Including someone again is the undo of a skip, so it needs no confirmation.
  const includeEmployee = (employee: Employee) => {
    const item = runItem(employee);
    if (!run || !item) return;
    void including.run(
      () => payroll.post(`${itemPath(run, item)}/unskip`, {}),
      runRead.reload,
    );
  };

  const removeEmployee = ({ hireId, name }: Employee) => {
    if (!hireId) return;
    openModal(
      <ConfirmActionModal
        title="Remove Employee"
        message={`Are you sure you want to remove ${name} from this pay run schedule?`}
        confirmLabel="Remove Employee"
        onConfirm={() =>
          payroll
            .remove(`${schedulePath}/employees/${encodeURIComponent(hireId)}`)
            .then(() => {
              reload();
              openModal(
                <PayrunStatusModal
                  title="Employee Removed"
                  message={`${name} has been removed from this pay run schedule.`}
                />,
              );
            })
        }
      />,
    );
  };

  return (
    <section className="space-y-5 py-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Go back" onClick={backToPayRuns}>
            <BackArrowIcon />
          </button>
          <h1 className="body-md-semibold text-[#1D1A27]">Edit Pay Run</h1>
        </div>
        <Button
          className="normal-case !bg-[#F04C4C] !text-white"
          size="SMALL"
          onClick={openDeleteFlow}>
          Delete Schedule
        </Button>
      </div>

      <article className="space-y-6 border border-[#EEEEF4] bg-white p-3 sm:p-6">
        <ScheduleSummaryCard
          schedule={toScheduleSummary(schedule)}
          action={<SecondaryAction onClick={openEditSchedule}>Edit Schedule</SecondaryAction>}
        />

        <ScheduleWalletCard
          wallet={schedule.wallet}
          action={
            <SecondaryAction onClick={openChangeWallet}>
              {schedule.wallet ? "Change Wallet" : "Choose Wallet"}
            </SecondaryAction>
          }
        />

        <MutationAlert
          error={including.error}
          uncertain={including.uncertain}
          onRefreshStatus={refreshStatus}
        />
        <EmployeeToolbar
          search={search}
          onSearchChange={setSearch}
          onAddEmployee={openAddEmployee}
        />
        <div className="mt-3">
          <EmployeeTable
            employees={shownEmployees}
            onRowAction={(employee, rect) =>
              setRowMenu((current) =>
                current?.employee.id === employee.id
                  ? null
                  : { employee, rect },
              )
            }
          />
        </div>
      </article>

      {rowMenu && (
        <EmployeeRowMenu
          employee={rowMenu.employee}
          anchorRect={rowMenu.rect}
          onClose={() => setRowMenu(null)}
          onAddAdjustment={() => openAdjustments(rowMenu.employee)}
          onSkipEmployee={() => skipEmployee(rowMenu.employee)}
          onIncludeEmployee={() => includeEmployee(rowMenu.employee)}
          onRemoveEmployee={() => removeEmployee(rowMenu.employee)}
        />
      )}
    </section>
  );
};
