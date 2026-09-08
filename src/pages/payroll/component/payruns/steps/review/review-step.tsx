import Button from "@/components/shared/form/button";
import { BackArrowIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import {
  contributionRows,
  payRunEmployees,
  payRunSchedule,
  payrunReviewSummary,
  type WalletOption,
} from "../../data";
import { ContributionTable } from "./contribution-table";
import { EmployeeTable } from "../../components/employee-table";
import { PaymentWalletCard } from "./payment-wallet-card";
import { ReviewSummaryCard } from "./review-summary-card";
import { ProcessOtpModal } from "../../modals/process-otp-modal";
import { PayrunStatusModal } from "../../modals/payrun-status-modal";
import { SaveScheduleModal } from "../../modals/save-schedule-modal";

interface ReviewStepProps {
  wallet: WalletOption;
  onProcessed: () => void;
  mode?: "wizard" | "process";
  onCancel?: () => void;
  /** Wizard mode only: called after "Pay Run Schedule Saved" is dismissed. */
  onSaved?: () => void;
}

export const ReviewStep = ({
  wallet,
  onProcessed,
  mode = "wizard",
  onCancel,
  onSaved,
}: ReviewStepProps) => {
  const { openModal } = useModal();
  const isProcess = mode === "process";

  const onSecondary = isProcess
    ? onCancel
    : () =>
        openModal(
          <SaveScheduleModal
            onConfirm={() =>
              openModal(
                <PayrunStatusModal
                  title="Pay Run Schedule Saved"
                  message="Your pay run schedule has been saved successfully. You can process the pay run anytime at your convenience."
                  onDone={onSaved}
                />,
              )
            }
          />,
        );

  return (
    <section className={isProcess ? "space-y-5 py-6" : "mt-7 space-y-5"}>
      {isProcess && (
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Go back" onClick={onCancel}>
            <BackArrowIcon />
          </button>
          <h1 className="body-sm-semibold text-[#1D1A27]">
            Process {payRunSchedule.name}
          </h1>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <ReviewSummaryCard summary={payrunReviewSummary} />
        <PaymentWalletCard wallet={wallet} />
      </div>

      <div className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
        <h2 className="body-sm-semibold text-[#1D1A27]">
          Employee and Employer Contribution
        </h2>
        <div className="mt-3">
          <ContributionTable rows={contributionRows} />
        </div>
      </div>

      <div className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
        <h2 className="body-sm-semibold text-[#1D1A27]">
          Employee Pay Breakdowns
        </h2>
        <div className="mt-3">
          <EmployeeTable employees={payRunEmployees} />
        </div>
      </div>

      <div className=" flex items-center justify-center my-10 gap-4">
        <Button
          color="WHITE"
          size="SMALL"
          onClick={onSecondary}>
          {isProcess ? "Cancel" : "Save Schedule"}
        </Button>
        <Button
          className=""
          size="SMALL"
          onClick={() =>
            openModal(<ProcessOtpModal onVerified={onProcessed} />)
          }>
          Confirm and Process
        </Button>
      </div>
    </section>
  );
};
