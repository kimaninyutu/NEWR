import { useState } from "react";
import { useNavigate } from "react-router";
import { ReadError } from "@/components/shared/read-error";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { PayrollLoading } from "../../common/payroll-loading";
import { usePayrollRead } from "../../common/use-payroll-read";
import { editSchedulePath, scheduleCalendarPath } from "../../routes";
import { PayRunEmptyState } from "./components/payrun-empty-state";
import { CreateScheduleModal } from "./modals/create-schedule-modal";
import { ActivePayRuns } from "./active-pay-runs";
import { ProcessPayRun } from "./process/process-pay-run";
import { PayrunSuccess } from "./success/payrun-success";
import { usePayrun } from "./context/use-payrun";

/** Transient screens layered on top of the persisted `scheduleStatus`. */
type View = "active" | "process" | "success";

const PayRuns = () => {
  const { openModal } = useModal();
  const navigate = useNavigate();
  const { scheduleStatus, setScheduleStatus, payslipSent, setPayslipSent } =
    usePayrun();
  const [view, setView] = useState<View>("active");
  const schedules = usePayrollRead<{ schedules: PayrollSchedule[] }>("schedules");

  const openCreateSchedule = () =>
    openModal(
      <CreateScheduleModal
        onCreated={(scheduleId) => navigate(editSchedulePath(scheduleId))}
      />,
    );

  if (schedules.error)
    return <ReadError error={schedules.error} onRetry={schedules.reload} />;
  if (!schedules.data) return <PayrollLoading label="Loading pay runs" />;

  if (schedules.data.schedules.length === 0) {
    return <PayRunEmptyState onCreateSchedule={openCreateSchedule} />;
  }

  if (view === "process") {
    return (
      <ProcessPayRun
        onBack={() => setView("active")}
        onProcessed={() => setView("success")}
      />
    );
  }

  if (view === "success") {
    return (
      <PayrunSuccess
        onClose={() => {
          setScheduleStatus("processed");
          setView("active");
        }}
        onPayslipSent={() => setPayslipSent(true)}
      />
    );
  }

  return (
    <ActivePayRuns
      schedules={schedules.data.schedules}
      processed={scheduleStatus === "processed"}
      payslipSent={payslipSent}
      onNewRun={openCreateSchedule}
      onProcess={() => {
        // A fresh run starts with no payslips sent.
        setPayslipSent(false);
        setView("process");
      }}
      onEdit={(scheduleId) => navigate(editSchedulePath(scheduleId))}
      onCancelled={() => {
        setScheduleStatus("active");
        setPayslipSent(false);
      }}
      onOpenCalendar={(scheduleId) => navigate(scheduleCalendarPath(scheduleId))}
    />
  );
};

export default PayRuns;
