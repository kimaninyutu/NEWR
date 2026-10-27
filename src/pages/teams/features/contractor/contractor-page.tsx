import { FormProvider } from "react-hook-form";
import type { ContractorType } from "@/utils/lib/form-validation/contractor-validation";
import HireWizardProgress from "../../common/hire-wizard-progress";
import HireWizardActions from "../../common/hire-wizard-actions";
import HireInviteSuccess from "../../common/hire-invite-success";
import { useContractorOnboarding } from "./use-contractor-onboarding";
const ContractorPage = ({
  contractorType = "individual",
}: {
  contractorType?: ContractorType;
}) => {
  const {
    methods,
    steps,
    activeStep,
    isLastStep,
    isFirstStep,
    handleNext,
    handleBack,
    handleSaveDraft,
    isSubmitting,
    isSavingDraft,
    showSuccess,
    isLoadingDraft,
    closeSuccess,
  } = useContractorOnboarding(contractorType);
  const step = steps[activeStep];
  const { title, sub } = step;
  if (isLoadingDraft) {
    return (
      <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
        <div className="max-w-2xl mx-auto space-y-3 mt-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 rounded bg-[#EEEEF4] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
        <HireWizardProgress
          steps={steps}
          activeStep={activeStep}
          onBack={handleBack}
          variant="contractor"
        />
        <div className="text-center mb-6 px-4">
          <h1 className="text-xl font-semibold text-[#1D1A27]">{title}</h1>
          <p className="text-xs text-[#514A68] mt-2">{sub}</p>
        </div>

        <div
          className={`bg-white border border-[#EBEBEF] rounded-[2px] p-5 mx-auto ${step.width}`}
        >
          {step.content}
        </div>

        <div className={`flex items-center gap-6 mt-8 mx-auto ${step.width}`}>
          <HireWizardActions
            isFirstStep={isFirstStep}
            isLastStep={isLastStep}
            isSubmitting={isSubmitting}
            isSavingDraft={isSavingDraft}
            onBack={handleBack}
            onNext={handleNext}
            onSaveDraft={handleSaveDraft}
            compact={false}
          />
        </div>

        <>
          {showSuccess && (
            <HireInviteSuccess
              name={methods.getValues("full_name")}
              workerType="contractor"
              onClose={closeSuccess}
            />
          )}
        </>
      </div>
    </FormProvider>
  );
};

export default ContractorPage;
