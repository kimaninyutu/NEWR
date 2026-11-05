import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import type { ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

export interface HireWizardStep<T extends FieldValues> {
  id: string;
  label: string;
  title: string;
  sub: string;
  width?: string;
  fields: (keyof T & FieldPath<T>)[];
  content: ReactNode;
}

interface HireWizardProgressProps {
  steps: readonly { label: string }[];
  activeStep: number;
  onBack: () => void;
  /** When set, completed steps become buttons that jump back to that step. */
  onStepClick?: (index: number) => void;
  variant: "employee" | "contractor" | "contractor-updated";
  showBack?: boolean;
}

export default function HireWizardProgress({
  steps,
  activeStep,
  onBack,
  onStepClick,
  variant,
  showBack = true,
}: HireWizardProgressProps) {
  const contractor = variant !== "employee";
  const updated = variant === "contractor-updated";
  return (
    <div
      className={`flex items-center justify-between gap-4 relative mx-auto mb-10${contractor ? " overflow-x-auto pb-2" : ""}`}
    >
      {showBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className=" p-2 text-[#363146] hover:bg-gray-200 rounded-full transition-colors cursor-pointer"
        >
          <ArrowLeft />
        </button>
      )}
      <div className="flex items-center justify-between w-full">
        {steps.map(({ label }, index) => {
          const isCurrent = index === activeStep;
          const isCompleted = index < activeStep;
          const labelClass = updated
            ? isCurrent
              ? "font-medium text-(--color-text-active)"
              : isCompleted
                ? "text-(--color-text-body)"
                : "text-(--color-text-caption)"
            : contractor
              ? isCurrent || isCompleted
                ? "font-semibold text-[#3C329D]"
                : "text-[#8B83A4]"
              : isCurrent
                ? "font-semibold text-[#3C329D]"
                : isCompleted
                  ? "text-[#1D1A27]"
                  : "text-[#8B83A4]";
          const knob = (
            <>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${isCompleted || isCurrent ? "bg-[#3C329D] text-white" : "bg-[#EAEAF2] text-[#8B83A4]"}`}
              >
                {isCompleted ? <CheckIcon /> : index + 1}
              </div>
              <span
                className={`text-xs md:text-sm whitespace-nowrap ${labelClass}`}
              >
                {label}
              </span>
            </>
          );
          return (
            <div
              key={label}
              className="flex items-center justify-between gap-2 md:gap-4"
            >
              {isCompleted && onStepClick ? (
                <button
                  type="button"
                  onClick={() => onStepClick(index)}
                  aria-label={`Go back to step ${index + 1}: ${label}`}
                  className="flex items-center justify-between gap-2 cursor-pointer rounded hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C329D]"
                >
                  {knob}
                </button>
              ) : (
                <div
                  className="flex items-center justify-between gap-2"
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {knob}
                </div>
              )}
              {index < steps.length - 1 && (
                <div className="flex items-center justify-center px-1 md:px-2">
                  <div
                    className={`h-[1.5px] w-6 ${contractor ? "md:w-8 " : ""}${isCompleted ? "bg-[#3C329D]" : "bg-[#DFDFEA]"}`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
