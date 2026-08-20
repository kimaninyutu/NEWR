import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface StartStepProps {
  currency?: "USD" | "GBP" | "EUR";
  onCancel: () => void;
  onContinue: () => void;
}

const StartStep = ({ currency, onCancel, onContinue }: StartStepProps) => {
  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <div>
          <h2 className="h6 text-(--color-text-heading)">
            Enable {currency} Wallet
          </h2>
          <p className="body-sm text-(--color-text-caption) mt-2">
            Set up your {currency} wallet
          </p>
        </div>
        <button
          onClick={onCancel}
          type="button"
          aria-label="Close"
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-5">
        <p className="body-sm text-(--color-text-body)">
          Your business is already verified with Rolla. To enable a {currency}{" "}
          wallet, you'll need to complete a separate verification for global
          wallet services
        </p>
        <p className="body-sm text-(--color-text-body)">
          This additional verification helps us confirm that your business is
          eligible to receive and hold {currency}.
        </p>
        <p className="body-sm text-(--color-text-body)">
          {currency} wallet availability depends on your business location and
          activity.
        </p>
        <p className="body-sm text-(--color-text-body)">
          Note: Incoming {currency} is converted to a supported {currency}{" "}
          stable coin and held in a custodial wallet. Your {currency} wallet
          receiving details are provided for receiving supported payments and
          are not a standalone checking account.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 px-6 pb-6 w-full">
        <Button
          color="WHITE"
          className="flex-1 border border-[#EEEEF4] text-(--color-text-body)"
          onClick={onCancel}>
          Cancel
        </Button>
        <Button className="flex-2" onClick={onContinue}>
          Start Verification
        </Button>
      </div>
    </div>
  );
};

export default StartStep;
