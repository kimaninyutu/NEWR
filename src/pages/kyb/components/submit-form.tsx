import { useState } from "react";
import { steps } from "../steps";
import Button from "@/components/shared/form/button";
import { CheckIcon } from "@/components/shared/icons";

const SubmitForm = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const totalSteps = steps.length;
  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = () => {
    if (!isLastStep) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (!isFirstStep) setCurrentStep((prev) => prev - 1);
  };

  return (
    <div className="space-y-8 mt-6">
      <div className="flex items-center justify-center w-full mb-8">
        {steps.map((_, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          return (
            <div key={index} className="flex items-center">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  isActive || isCompleted
                    ? "bg-[#3C329D] text-white"
                    : "bg-[#F3F4F6] text-[#8B83A4]"
                }`}
              >
                {isCompleted ? <CheckIcon /> : index + 1}
              </div>

              {index < totalSteps - 1 && (
                <div className="w-8 mx-4 border-t border-[#EEEEF4]"></div>
              )}
            </div>
          );
        })}
      </div>

      <div>
        <h1 className="text-xl font-bold text-[#1D1A27] mb-1">
          {steps[currentStep].title}
        </h1>
        <p className="text-sm text-[#514A68] mb-8">{steps[currentStep].desc}</p>

        <div className="mb-8">{steps[currentStep].component}</div>

        <div className="flex items-center gap-4 w-full">
          {!isFirstStep && (
            <Button
              variant="SECONDARY"
              className="w-full bg-[#F3F3F3] text-[#1D1A27] border-none"
              onClick={handleBack}
            >
              Back
            </Button>
          )}

          <Button className="w-full " onClick={handleNext}>
            {isLastStep ? "Submit" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SubmitForm;
