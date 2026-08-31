import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface SubmittedStepProps {
  currency?: "USD" | "GBP" | "EUR";
  onDone: () => void;
}

const SubmittedStep = ({ currency, onDone }: SubmittedStepProps) => {
  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-4">
        <h2 className="h6 text-(--color-text-heading)">
          Verification submitted
        </h2>
        <button
          onClick={onDone}
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="px-6 pb-6 flex flex-col gap-5">
        <div className="flex justify-center my-4">
          <div className="relative flex items-center justify-center w-32 h-32">
            <div className="absolute w-full h-full rounded-full bg-[#E7F6ED]/40" />
            <div className="absolute w-24 h-24 rounded-full bg-[#E7F6ED]/70" />
            <div className="relative w-16 h-16 bg-[#69F0AE] rounded-full flex items-center justify-center z-10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
        </div>

        <p className="body-sm text-(--color-text-body)">
          Thanks. We've received your verification information.
        </p>
        <p className="body-sm text-(--color-text-body)">
          We're checking your information now. No further action is needed
          at the moment.
        </p>
        <p className="body-sm text-(--color-text-body)">
          We'll update you on your {currency} wallet status once the review is
          complete.
        </p>
      </div>

      <div className="px-6 pb-6">
        <Button className="w-full" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
};

export default SubmittedStep;
