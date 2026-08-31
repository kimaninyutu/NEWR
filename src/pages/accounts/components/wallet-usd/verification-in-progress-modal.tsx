import { useNavigate } from "react-router";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";

const VerificationInProgressModal = ({ currency }: { currency: string }) => {
  const navigate = useNavigate();
  const { closeModal } = useModal();

  const handleBack = () => {
    closeModal();
    navigate("/accounts");
  };

  return (
    <div className="bg-white rounded w-[380px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <h2 className="h6 text-(--color-text-heading)">
          Verification in Progress
        </h2>
        <button
          onClick={closeModal}
          type="button"
          aria-label="Close"
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-5">
        <p className="body-sm text-(--color-text-caption) text-start">
          Your {currency} wallet verification is being reviewed.
        </p>
        <div className="flex justify-center mb-7">
          <img src="/assets/reviewing-img.png" alt="Reviewing" />
        </div>
        <p className="body-sm text-(--color-text-body)">
          No action is needed from you right now.
        </p>
        <p className="body-sm text-(--color-text-body)">
          We'll update you on your {currency} wallet status once the review is
          complete.
        </p>

        <div className="space-y-4 bg-[#F9F9F9] rounded px-4 py-3">
          <p className="body-md-semibold text-(--color-text-heading)">
            Estimated completion time
          </p>
          <p className="body-sm text-(--color-text-body)">3-5 Working Days</p>
        </div>
      </div>

      <div className="px-6 pb-6">
        <Button className="w-full" onClick={handleBack}>
          Back to Wallets
        </Button>
      </div>
    </div>
  );
};

export default VerificationInProgressModal;
