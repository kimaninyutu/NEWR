import { useNavigate } from "react-router";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";

const ReviewIllustration = () => (
  <svg
    width="120"
    height="100"
    viewBox="0 0 120 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <rect x="30" y="10" width="52" height="68" rx="6" fill="#EEEEF4" />
    <rect x="40" y="24" width="32" height="4" rx="2" fill="#C7C2D9" />
    <rect x="40" y="34" width="32" height="4" rx="2" fill="#C7C2D9" />
    <rect x="40" y="44" width="20" height="4" rx="2" fill="#C7C2D9" />
    <circle cx="78" cy="66" r="22" fill="#CEFEC8" />
    <circle cx="74" cy="62" r="10" stroke="#3C329D" strokeWidth="4" />
    <line
      x1="81.5"
      y1="69.5"
      x2="90"
      y2="78"
      stroke="#3C329D"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

const VerificationInProgressModal = () => {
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
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-5">
        <div className="flex justify-center my-2">
          <ReviewIllustration />
        </div>

        <p className="body-sm text-(--color-text-body) text-center">
          Your USD wallet verification is being reviewed.
        </p>
        <p className="body-sm text-(--color-text-body) text-center">
          No action is needed from you right now.
        </p>
        <p className="body-sm text-(--color-text-body) text-center">
          We'll update you on your USD wallet status once the review is
          complete.
        </p>

        <div className="flex items-center justify-between border border-[#EEEEF4] rounded-lg px-4 py-3">
          <span className="body-sm text-(--color-text-caption)">
            Estimated completion time
          </span>
          <span className="body-sm-semibold text-(--color-text-heading)">
            3-5 Working Days
          </span>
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
