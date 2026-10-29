import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface VerifyStepProps {
  submitting?: boolean;
  /** Seconds remaining before retrying is allowed again (429 cooldown). */
  retryAfter?: number | null;
  onBack: () => void;
  onVerify: () => void;
  onClose: () => void;
}

const REQUIREMENTS = [
  "Answer a few questions about your business",
  "Accept our banking partner's terms",
  "Occasionally, complete an extra identity check with our partner",
];

const VerifyStep = ({
  submitting = false,
  retryAfter = null,
  onBack,
  onVerify,
  onClose,
}: VerifyStepProps) => {
  const disabled = submitting || retryAfter !== null;
  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <h2 className="h6 text-(--color-text-heading)">
          Complete business verification
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-5">
        <p className="body-sm text-(--color-text-body)">
          We'll send the business details you've already given us to our
          banking partner for verification.
        </p>

        <div className="flex flex-col gap-2">
          <p className="body-sm text-(--color-text-body)">
            You may be asked to:
          </p>
          <ul className="list-disc pl-5 flex flex-col gap-1">
            {REQUIREMENTS.map((item) => (
              <li key={item} className="body-sm text-(--color-text-body)">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="body-sm text-(--color-text-body)">
          If anything is missing, we'll ask for it here.
        </p>
      </div>

      <div className="flex items-center gap-4 px-6 pb-6">
        <Button
          color="WHITE"
          className="flex-1 border border-[#EEEEF4] text-(--color-text-body)"
          onClick={onBack}
          disabled={disabled}>
          Back
        </Button>
        <Button className="flex-1" onClick={onVerify} disabled={disabled}>
          {submitting
            ? "Verifying…"
            : retryAfter !== null
              ? `Try again in ${retryAfter}s`
              : "Verify"}
        </Button>
      </div>
    </div>
  );
};

export default VerifyStep;
