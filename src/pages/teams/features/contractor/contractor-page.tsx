import { FormProvider, useWatch } from "react-hook-form";
import { useParams } from "react-router";
import type { ContractorType } from "@/utils/lib/form-validation/contractor-validation";
import HireWizardProgress from "../../common/hire-wizard-progress";
import HireWizardActions from "../../common/hire-wizard-actions";
import HireInviteSuccess from "../../common/hire-invite-success";
import { useContractorOnboarding } from "./use-contractor-onboarding";
import CoverageStep from "./components/coverage-step";
import SignatureStep from "./components/signature-step";
import HiringFormProvider from "../../common/hiring-form-provider";
import { HireCountryContext } from "../../hooks/hiring-form-context";
const ContractorPage = ({
  contractorType = "individual",
}: {
  contractorType?: ContractorType;
}) => {
  const {
    methods,
    steps,
    activeStep,
    isCoverage,
    isLastStep,
    isFirstStep,
    handleNext,
    handleBack,
    goToStep,
    handleSaveDraft,
    isSubmitting,
    isSavingDraft,
    showSuccess,
    isLoadingDraft,
    closeSuccess,
    countryConfiguration,
    draftError,
    retryDraft,
    hireId,
    signAgreement,
    resolvedContractorType,
  } = useContractorOnboarding(contractorType);
  const progressSteps = steps;
  const step = isCoverage
    ? {
        ...steps[activeStep],
        id: "coverage",
        title: "Coverage",
        sub: "Want a extra peace of mind? Explore our coverage options",
        width: "max-w-[700px]",
        content: <CoverageStep />,
      }
    : steps[activeStep];
  const paymentType = useWatch({
    control: methods.control,
    name: "payment_contract_type",
  });
  const agreementType = useWatch({
    control: methods.control,
    name: "agreement_type",
  });
  const hideActions =
    (step.id === "payment" && !paymentType) ||
    (step.id === "compliance" && !agreementType);
  const { title, sub } = step;
  if (draftError)
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl space-y-4 p-8 body-sm text-(--color-text-error)"
      >
        <p>{draftError}</p>
        <button type="button" onClick={retryDraft} className="underline">
          Try again
        </button>
      </div>
    );
  if (isLoadingDraft) {
    return (
      <div className="min-h-screen w-full px-4 py-6 body-sm text-(--color-text-body) [&_label]:font-medium [&_label]:text-(--color-text-body)">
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
      <HireCountryContext.Provider value={countryConfiguration}>
        <div className="min-h-screen w-full px-4 py-6 body-sm text-(--color-text-body) [&_label]:font-medium [&_label]:text-(--color-text-body)">
          <HireWizardProgress
            steps={progressSteps}
            activeStep={Math.min(activeStep, progressSteps.length - 1)}
            onBack={handleBack}
            onStepClick={goToStep}
            variant="contractor-updated"
          />
          <div className="text-center mb-6 px-4">
            <h1 className="h6 text-(--color-text-heading)">{title}</h1>
            <p className="mt-4 body-md text-(--color-text-caption)">{sub}</p>
          </div>

          <div
            className={`${step.id === "signature" ? "" : `border border-(--color-secondary) bg-(--color-surface-primary) ${isCoverage ? "" : "p-6"}`} mx-auto ${step.width}`}
          >
            {step.id === "signature" ? (
              <SignatureStep
                contractorType={resolvedContractorType}
                hireId={hireId}
                onSign={signAgreement}
                busy={isSubmitting || isSavingDraft}
              />
            ) : (
              step.content
            )}
            {methods.formState.errors.root?.server?.message && (
              <p
                role="alert"
                className="mt-4 body-sm text-(--color-text-error)"
              >
                {methods.formState.errors.root.server.message}
              </p>
            )}
          </div>

          {!hideActions && (
            <div
              className={`flex items-center gap-6 mt-8 mx-auto ${step.width}`}
            >
              <HireWizardActions
                isFirstStep={isFirstStep}
                isLastStep={isLastStep || step.id === "review"}
                isSubmitting={isSubmitting}
                isSavingDraft={isSavingDraft}
                onBack={handleBack}
                onNext={handleNext}
                onSaveDraft={handleSaveDraft}
                compact={false}
                nextLabel={
                  step.id === "review"
                    ? agreementType === "standard"
                      ? "Review and Sign"
                      : "Review Agreement"
                    : undefined
                }
              />
            </div>
          )}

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
      </HireCountryContext.Provider>
    </FormProvider>
  );
};

export default function ContractorForm(props: {
  contractorType?: ContractorType;
}) {
  const { id } = useParams();
  return (
    <HiringFormProvider>
      <ContractorPage
        key={`${id ?? "new"}:${props.contractorType ?? "individual"}`}
        {...props}
      />
    </HiringFormProvider>
  );
}
