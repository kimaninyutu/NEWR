import { useState } from "react";
import { useNavigate } from "react-router";
import { useModal } from "@/utils/hooks/useModal";
import { PayRunEditor } from "./payrun-editor";
import { PayRunEmptyState } from "./components/payrun-empty-state";
import { ScheduleFormModal } from "./modals/schedule-form-modal";
import { ActivePayRuns } from "./active-pay-runs";
import { ReviewStep } from "./steps/review/review-step";
import { PayrunSuccess } from "./success/payrun-success";
import { payrunWallets } from "./data";
import { usePayrun } from "./context/use-payrun";

/** Transient screens layered on top of the persisted `scheduleStatus`. */
type View = "active" | "new" | "process" | "success";

const PayRuns = () => {
  const { openModal } = useModal();
  const navigate = useNavigate();
  const { scheduleStatus, setScheduleStatus, payslipSent, setPayslipSent } =
    usePayrun();
  const [view, setView] = useState<View>("active");

  /** Begin a fresh run: clear the "payslip sent" flag from the previous one. */
  const startRun = (next: View) => {
    setPayslipSent(false);
    setView(next);
  };

  const usdWallet =
    payrunWallets.find((wallet) => wallet.id === "usd") ?? payrunWallets[0];

  const openScheduleForm = () =>
    openModal(
      <ScheduleFormModal
        onCreated={() => {
          // Schedule now exists; step straight into the setup wizard
          // (Earnings & Deductions -> Payment Wallet -> Review).
          setScheduleStatus("active");
          startRun("new");
        }}
      />,
    );

  if (scheduleStatus === "none") {
    return <PayRunEmptyState onCreateSchedule={openScheduleForm} />;
  }

  if (view === "new") {
    return (
      <PayRunEditor
        onBack={() => setView("active")}
        onProcessed={() => setScheduleStatus("processed")}
        onPayslipSent={() => setPayslipSent(true)}
      />
    );
  }

  if (view === "process") {
    return (
      <ReviewStep
        mode="process"
        wallet={usdWallet}
        onCancel={() => setView("active")}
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
      onNewRun={() => startRun("new")}
      onProcess={() => startRun("process")}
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
