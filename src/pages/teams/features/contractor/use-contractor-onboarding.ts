import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDraft } from "../../hooks/use-hire-draft";
import {
  saveHireDraft,
  submitHireAndInvite,
} from "../../common/hire-submission";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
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
import { resolveDocuments } from "./contractor-documents";
import { getContractorSteps } from "./contractor-steps";
export function useContractorOnboarding(contractorType: ContractorType) {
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
    resolver: zodResolver(getContractorFullSchema(contractorType)),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit, reset } = methods;
  const steps = getContractorSteps(contractorType);

  const isLoadingDraft = useHireDraft(
    draftId,
    businessId,
    reset,
    mapHireToFormValues,
  );

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  const handleNext = async () => {
    if (isSubmitting || isSavingDraft) return;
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
    if (!businessId) return;
    setIsSavingDraft(true);
    try {
      const data = methods.getValues();
      const documents = await resolveDocuments(data, businessId);
      const payload = buildDraftPayload(data, documents);
      const savedHireId = await saveHireDraft(businessId, hireId, payload);
      if (!hireId) setHireId(savedHireId);
      navigate(teamRoutes.onboarding);
    } catch (err) {
      console.error(err);
      showError(getErrorMessage(err));
    } finally {
      setIsSavingDraft(false);
    }
  };

  const onSubmit = async (data: ContractorFullType) => {
    if (!businessId) return;
    setIsSubmitting(true);
    try {
      const documents = await resolveDocuments(data, businessId);
      const payload = buildPayload(data, documents);
      await submitHireAndInvite(businessId, hireId, payload, setHireId);
      setActiveStep(steps.findIndex(({ id }) => id === "signature"));
      scrollToTop("dashboard-scroll-container");
    } catch (err) {
      console.error(err);
      showError(getErrorMessage(err));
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
    isLoadingDraft,
    closeSuccess,
  };
}
