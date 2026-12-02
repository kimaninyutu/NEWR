import { BackArrowIcon, CheckIcon } from "@/components/shared/icons";
import type { PayRunStep } from "../data";

interface PayRunStepperProps {
  steps: PayRunStep[];
  activeStep: number;
  onBack?: () => void;
}

type StepState = "done" | "active" | "upcoming";

const Step = ({ step, state }: { step: PayRunStep; state: StepState }) => (
  <div
    className={`flex shrink-0 items-center gap-1.5 ${
      state === "upcoming" ? "" : "font-semibold text-[#3C329D]"
    }`}>
    <span
      className={`flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium ${
        state === "upcoming"
          ? "bg-[#EEEEF4] text-[#514A68]"
          : "bg-[#3C329D] text-white"
      }`}>
      {state === "done" ? <CheckIcon /> : step.id}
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
        <Step
          step={step}
          state={
            step.id < activeStep
              ? "done"
              : step.id === activeStep
                ? "active"
                : "upcoming"
          }
        />
        {index < steps.length - 1 && (
          <span className="mx-auto h-px w-10 bg-[#DFDFEA]" />
        )}
      </div>
    ))}
  </div>
);
