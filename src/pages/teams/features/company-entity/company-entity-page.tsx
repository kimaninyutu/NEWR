import { FormProvider } from "react-hook-form";
import HireWizardProgress from "../../common/hire-wizard-progress";
import HireWizardActions from "../../common/hire-wizard-actions";
import HireInviteSuccess from "../../common/hire-invite-success";
import { useEmployeeOnboarding } from "./use-employee-onboarding";
const CompanyEntityPage = () => {
  const {
    methods,
    steps,
    activeStep,
    isFirstStep,
    isLastStep,
    isCompanyCompensation,
    isCompanyDocumentation,
    isCompanyReview,
    isRollaReview,
    isCompanyDesignStep,
    handleNext,
    handleBack,
    handleSaveDraft,
    isSubmitting,
    isSavingDraft,
    showSuccess,
    isLoadingDraft,
    closeSuccess,
  } = useEmployeeOnboarding();
  const step = steps[activeStep];
  const { title, sub } = step;
  const footerButtons = (
    <HireWizardActions
      isFirstStep={isFirstStep}
      isLastStep={isLastStep}
      isSubmitting={isSubmitting}
      isSavingDraft={isSavingDraft}
      onBack={handleBack}
      onNext={handleNext}
      onSaveDraft={handleSaveDraft}
      compact={isCompanyReview}
    />
  );
  if (isLoadingDraft) {
    return (
      <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
        <div className="max-w-3xl mx-auto space-y-3 mt-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 rounded bg-[#EEEEF4] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div
        className={`w-full bg-[#F9F9FB] min-h-screen px-4 ${isCompanyDesignStep ? "py-8" : "py-6"}`}
      >
        <HireWizardProgress
          steps={steps}
          activeStep={activeStep}
          onBack={handleBack}
          variant="employee"
        />
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[#1D1A27]">{title}</h1>
          <p
            className={`text-sm text-[#514A68] ${isCompanyDesignStep ? "mt-4" : "mt-1"}`}
          >
            {sub}
          </p>
        </div>

        {step.id === "documents" && (
          <section
            aria-labelledby="employment-contract-title"
            className="mx-auto mb-8 w-full max-w-[560px] rounded-lg border border-[#DFDFEA] bg-white p-6 text-[#514A68] sm:p-10"
          >
            <h2
              id="employment-contract-title"
              className="text-lg font-semibold text-[#514A68]"
            >
              Employment contract
            </h2>
            <p className="mt-3 text-sm text-[#514A68]">
              We&apos;ll generate the employment contract based on the
              employment and compensation details provided. The employee will
              review and sign it during onboarding.
            </p>
          </section>
        )}

        <div
          className={
            isRollaReview
              ? "mx-auto max-w-[1100px]"
              : `bg-white border border-[#EBEBEF] rounded mx-auto ${isCompanyDesignStep ? "max-w-[600px] p-6" : "p-6 md:p-8 max-w-3xl"}`
          }
        >
          {step.content}
          {isCompanyReview && (
            <div className="mt-8 border-t border-[#EEEEF4] pt-6">
              <div className="mx-auto flex max-w-[400px]">{footerButtons}</div>
            </div>
          )}
        </div>

        {!isCompanyReview && !isRollaReview && (
          <div
            className={`flex items-center gap-8 mx-auto ${isCompanyCompensation ? "mt-8 max-w-[600px]" : isCompanyDocumentation ? "mt-12 max-w-[600px]" : "mt-16 max-w-2xl"}`}
          >
            {footerButtons}
          </div>
        )}

        <>
          {showSuccess && (
            <HireInviteSuccess
              name={methods.getValues("full_name")}
              workerType="employee"
              onClose={closeSuccess}
            />
          )}
        </>
      </div>
    </FormProvider>
  );
};

export default CompanyEntityPage;
