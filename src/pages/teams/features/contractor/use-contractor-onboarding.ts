import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDraft } from "../../hooks/use-hire-draft";
import {
  saveHireDraft,
  submitHireAndInvite,
} from "../../common/hire-submission";
import { useCallback, useState } from "react";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import {
  useHiringMetadata,
  useHireCountryConfiguration,
} from "../../hooks/hiring-form-context";
import {
  applyHireFormErrors,
  contractorErrorField,
} from "../../common/hire-form-errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { scrollToTop } from "@/utils/utils";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import {
  getContractorFullSchema,
  type ContractorFullType,
  type ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import { initialValues } from "./contractor-defaults";
import {
  mapHireToFormValues,
  buildDraftPayload,
  buildPayload,
} from "./contractor-mappers";
import {
  resolveDocuments,
  resolveOnboardingDocuments,
} from "./contractor-documents";
import { getContractorSteps } from "./contractor-steps";
export function useContractorOnboarding(contractorType: ContractorType) {
  const metadata = useHiringMetadata();
  const [resolvedContractorType, setResolvedContractorType] =
    useState(contractorType);
  const onDraftLoaded = useCallback(
    (hire: Hire) =>
      setResolvedContractorType(hire.contractor?.type ?? contractorType),
    [contractorType],
  );
  const navigate = useNavigate();
  const { id: draftId } = useParams<{ id?: string }>();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;

  const [activeStep, setActiveStep] = useState(0);
  const [isCoverage, setIsCoverage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  // Tracks the hire this wizard is writing to — seeded from the route when
  // resuming a draft, or set once createHire succeeds so a retry after a
  // failed sendInvitation (e.g. a network blip) only retries the invitation
  // instead of creating a second hire / hitting the duplicate-email 409.
  const [hireId, setHireId] = useState<string | null>(draftId ?? null);

  const methods = useForm<ContractorFullType>({
    resolver: zodResolver(
      getContractorFullSchema(resolvedContractorType, metadata),
    ),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit, reset } = methods;
  const country = useWatch({ control: methods.control, name: "country" });
  const countryConfiguration = useHireCountryConfiguration(country);
  const steps = getContractorSteps(resolvedContractorType);

  const draft = useHireDraft(
    draftId,
    businessId,
    reset,
    mapHireToFormValues,
    onDraftLoaded,
  );

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;
  const reportError = (error: unknown) => {
    const paths = applyHireFormErrors(
      error,
      methods.setError,
      contractorErrorField,
    );
    const index = steps.findIndex((step) =>
      step.fields.some((field) =>
        paths.some((path) => path === field || path.startsWith(`${field}.`)),
      ),
    );
    if (index >= 0) {
      setActiveStep(index);
      setIsCoverage(false);
    }
    showError(getErrorMessage(error));
    scrollToTop("dashboard-scroll-container");
  };

  const handleNext = async () => {
    if (isSubmitting || isSavingDraft) return;
    if (country && !countryConfiguration.data) {
      showError(
        countryConfiguration.error || "Wait for country settings to load",
      );
      setActiveStep(0);
      return;
    }
    if (isCoverage) {
      setIsCoverage(false);
      setActiveStep((prev) => prev + 1);
      scrollToTop("dashboard-scroll-container");
      return;
    }
    const fieldsToValidate = steps[activeStep].fields;
    const isValid = await trigger(fieldsToValidate, { shouldFocus: true });
    if (!isValid) return;

    if (isLastStep) {
      if (!methods.getValues("agreement_signature")) {
        methods.setError("agreement_signature", {
          type: "required",
          message: "Review and sign the agreement to continue",
        });
        scrollToTop("dashboard-scroll-container");
        return;
      }
      setShowSuccess(true);
    } else if (steps[activeStep].id === "review") {
      await handleSubmit(onSubmit, (errors) => {
        const invalidStep = steps.findIndex(({ fields }) =>
          fields.some((field) => errors[field]),
        );
        if (invalidStep >= 0) setActiveStep(invalidStep);
        scrollToTop("dashboard-scroll-container");
      })();
    } else {
      if (steps[activeStep].id === "compliance") {
        setIsCoverage(true);
      } else {
        setActiveStep((prev) => prev + 1);
      }
      scrollToTop("dashboard-scroll-container");
    }
  };

  const handleBack = () => {
    if (isCoverage) {
      setIsCoverage(false);
      scrollToTop("dashboard-scroll-container");
      return;
    }
    if (steps[activeStep].id === "review") {
      setActiveStep((prev) => prev - 1);
      setIsCoverage(true);
      scrollToTop("dashboard-scroll-container");
      return;
    }
    if (isFirstStep) {
      navigate(draftId ? teamRoutes.onboarding : teamRoutes.selectContractor);
      return;
    }
    setActiveStep((prev) => prev - 1);
    scrollToTop("dashboard-scroll-container");
  };

  const handleSaveDraft = async () => {
    if (!businessId || isSavingDraft || isSubmitting) return;
    methods.clearErrors("root.server");
    setIsSavingDraft(true);
    try {
      const data = methods.getValues();
      if (data.devices?.length) {
        methods.setError("devices", {
          type: "server",
          message:
            "Device assignments cannot be saved yet. Remove them to continue.",
        });
        setActiveStep(2);
        return;
      }
      const documents = await resolveDocuments(data, businessId);
      const onboardingDocuments = await resolveOnboardingDocuments(
        data,
        businessId,
      );
      const payload = buildDraftPayload(
        data,
        documents,
        resolvedContractorType,
        onboardingDocuments,
      );
      const savedHireId = await saveHireDraft(businessId, hireId, payload);
      if (!hireId) setHireId(savedHireId);
      navigate(teamRoutes.onboarding);
    } catch (err) {
      console.error(err);
      reportError(err);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const onSubmit = async (data: ContractorFullType) => {
    if (!businessId) return;
    setIsSubmitting(true);
    try {
      const documents = await resolveDocuments(data, businessId);
      const onboardingDocuments = await resolveOnboardingDocuments(
        data,
        businessId,
      );
      const payload = buildPayload(
        data,
        documents,
        resolvedContractorType,
        onboardingDocuments,
      );
      await submitHireAndInvite(businessId, hireId, payload, setHireId);
      setActiveStep(steps.findIndex(({ id }) => id === "signature"));
      scrollToTop("dashboard-scroll-container");
    } catch (err) {
      console.error(err);
      reportError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeSuccess = () => {
    setShowSuccess(false);
    navigate(teamRoutes.onboarding);
  };
  return {
    methods,
    steps,
    activeStep,
    isCoverage,
    isLastStep,
    isFirstStep,
    handleNext,
    handleBack,
    handleSaveDraft,
    isSubmitting,
    isSavingDraft,
    showSuccess,
    isLoadingDraft: draft.loading,
    draftError: draft.error,
    retryDraft: draft.retry,
    closeSuccess,
    countryConfiguration,
  };
}
