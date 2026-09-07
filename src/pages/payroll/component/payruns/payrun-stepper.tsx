import { BackArrowIcon } from "@/components/shared/icons";
import type { PayRunStep } from "./data";

interface PayRunStepperProps {
  steps: PayRunStep[];
  activeStep: number;
  onBack?: () => void;
}

const Step = ({ step, active }: { step: PayRunStep; active: boolean }) => (
  <div
    className={`flex shrink-0 items-center gap-1.5 ${
      active ? "font-semibold text-[#3C329D]" : ""
    }`}>
    <span
      className={`grid h-5 w-5 place-items-center rounded-full ${
        active ? "bg-[#3C329D] text-white" : "bg-[#EEEEF4] text-[#514A68]"
      }`}>
      {step.id}
    </span>
    <span className="hidden lg:inline">{step.label}</span>
  </div>
);

export const PayRunStepper = ({
  steps,
  activeStep,
  onBack,
}: PayRunStepperProps) => (
  <div className="flex items-center gap-4 body-xs text-[#514A68]">
    <button
      type="button"
      onClick={onBack}
      aria-label="Go back"
      className="shrink-0">
      <BackArrowIcon />
    </button>
    {steps.map((step, index) => (
      <div key={step.id} className="flex flex-1 items-center gap-4">
        <Step step={step} active={step.id === activeStep} />
        {index < steps.length - 1 && (
          <span className="h-px flex-1 bg-[#DFDFEA]" />
        )}
      </div>
    ))}
  </div>
);
