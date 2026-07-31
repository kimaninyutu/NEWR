import type { OnboardingHire } from "@/data/onboarding-fake-data";
import Button from "@/components/shared/form/button";

export const ActivateStep = ({
  hire,
  onDone,
}: {
  hire: OnboardingHire;
  onDone: () => void;
}) => (
  <div className="text-center py-10">
    <h1 className="h5 font-bold text-(--color-text-heading)">
      Activate Contract
    </h1>

    <div className="flex justify-center my-8">
      <div className="relative flex items-center justify-center w-50 h-50">
        <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
        <div className="absolute w-40 h-40 rounded-full shadow-lg opacity-80"></div>
        <div className="absolute w-30 h-30 rounded-full shadow-lg"></div>

        <div className="relative w-20 h-20 bg-[#69F0AE] rounded-full flex items-center justify-center shadow-sm z-10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-15 w-15 text-white"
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
    <p className="w-[446px] body text-(--color-text-body) text-start mt-2 mx-auto">
      Congratulations, The contract for {hire.name} has been activated. Please
      review the attached document.
    </p>

    <Button onClick={onDone} className="mt-8 max-w-md w-full mx-auto">
      Complete Onboarding
    </Button>
  </div>
);
