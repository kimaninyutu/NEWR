import { useState } from "react";
import { useNavigate } from "react-router";
import { useModal } from "@/utils/hooks/useModal";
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

  const openCreateSchedule = () =>
    openModal(
      <CreateScheduleModal
        onCreated={() => {
          setScheduleStatus("active");
          setView("active");
        }}
      />,
    );

  if (scheduleStatus === "none") {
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
      processed={scheduleStatus === "processed"}
      payslipSent={payslipSent}
      onNewRun={openCreateSchedule}
      onProcess={() => {
        // A fresh run starts with no payslips sent.
        setPayslipSent(false);
        setView("process");
      }}
      onEdit={() => navigate("/payroll/pay-runs/edit")}
      onCancelled={() => {
        setScheduleStatus("active");
        setPayslipSent(false);
      }}
      onOpenCalendar={() => navigate("/payroll/pay-runs/calendar")}
    />
  );
};

export default PayRuns;
