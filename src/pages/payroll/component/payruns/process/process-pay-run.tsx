import { useState } from "react";
import { format } from "date-fns";
import { BackArrowIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { ActionFooter } from "../../../common/action-footer";
import { ConfirmActionModal } from "../components/confirm-action-modal";
import { AddAdjustmentModal, type Adjustment } from "../modals/add-adjustment-modal";
import { PayrunStatusModal } from "../modals/payrun-status-modal";
import { ProcessOtpModal } from "../modals/process-otp-modal";
import {
  fxRates,
  payrunDetails,
  payrunEmployees,
  payrunTotals,
  type PayrunEmployee,
} from "./data";
import { FxRatesCard } from "./fx-rates-card";
import { PayrunEmployeeTable } from "./payrun-employee-table";
import { PayrunReview } from "./payrun-review";
import { PayrunStatCards } from "./payrun-stat-cards";

interface ProcessPayRunProps {
  onBack: () => void;
  onProcessed: () => void;
}

type Stage = "details" | "review";

/** Deductions are subtracted from pay; every other adjustment type is added to earnings. */
const withAdjustment = (employee: PayrunEmployee, adjustment: Adjustment): PayrunEmployee => {
  const line = { id: `adjustment-${Date.now()}`, label: adjustment.name, amount: adjustment.amount };
  return adjustment.type === "Deductions"
    ? { ...employee, employeeDeductions: [...employee.employeeDeductions, line] }
    : { ...employee, earnings: [...employee.earnings, line] };
};

/**
 * Process Pay Run: the pay run details (employees, adjustments, FX rates),
 * then a review page whose submission is confirmed with an OTP.
 */
export const ProcessPayRun = ({ onBack, onProcessed }: ProcessPayRunProps) => {
  const { openModal } = useModal();
  const [stage, setStage] = useState<Stage>("details");
  const [employees, setEmployees] = useState(payrunEmployees);
  const [ratesLockedAt, setRatesLockedAt] = useState(payrunDetails.ratesLockedAt);
  const [authorized, setAuthorized] = useState(false);

  const showStage = (next: Stage) => {
    setStage(next);
    window.scrollTo({ top: 0 });
  };

  const addAdjustment = (employee: PayrunEmployee) =>
    openModal(
      <AddAdjustmentModal
        onAdded={(adjustment) =>
          setEmployees((current) =>
            current.map((item) => (item.id === employee.id ? withAdjustment(item, adjustment) : item)),
          )
        }
      />,
    );

  const skipEmployee = (employee: PayrunEmployee) =>
    openModal(
      <ConfirmActionModal
        title="Skip Employee"
        message={`Are you sure you want to skip ${employee.name} in this pay run?`}
        confirmLabel="Skip Employee"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Employee Skipped"
              message={`${employee.name} has been skipped for this pay run.`}
              onDone={() =>
                setEmployees((current) => current.filter((item) => item.id !== employee.id))
              }
            />,
          )
        }
      />,
    );

  const isDetails = stage === "details";

  return (
    <section className="space-y-6 py-6">
      <header className="space-y-2">
        <div className="flex items-center gap-4">
          {isDetails && (
            <button type="button" aria-label="Back to pay runs" onClick={onBack}>
              <BackArrowIcon />
            </button>
          )}
          <h1 className="body-lg-semibold text-[#1D1A27]">{payrunDetails.name}</h1>
        </div>
        <p className={`body-xs text-[#363146] ${isDetails ? "pl-10" : ""}`}>
          {payrunDetails.period} &middot; Pay date {payrunDetails.payDate}
        </p>
      </header>

      <PayrunStatCards totals={payrunTotals} />

      {isDetails ? (
        <>
          <PayrunEmployeeTable
            employees={employees}
            payDate={payrunDetails.disbursementDate}
            onAddAdjustment={addAdjustment}
            onSkip={skipEmployee}
          />
          <FxRatesCard
            rates={fxRates}
            totals={payrunTotals}
            lockedAt={ratesLockedAt}
            onRefreshRates={() => setRatesLockedAt(format(new Date(), "HH:mm"))}
            footer={
              <ActionFooter
                onBack={onBack}
                primaryLabel="Review and Submit"
                onPrimary={() => showStage("review")}
              />
            }
          />
        </>
      ) : (
        <>
          <PayrunReview
            rates={fxRates}
            totals={payrunTotals}
            ratesLockedUntil={payrunDetails.ratesLockedUntil}
            disbursementDate={payrunDetails.disbursementDate}
            authorized={authorized}
            onAuthorizedChange={setAuthorized}
          />
          <div className="py-6">
            <ActionFooter
              onBack={() => showStage("details")}
              primaryLabel="Submit Payrun"
              primaryDisabled={!authorized}
              onPrimary={() => openModal(<ProcessOtpModal onVerified={onProcessed} />)}
            />
          </div>
        </>
      )}
    </section>
  );
};
