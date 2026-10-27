import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDraft } from "../../hooks/use-hire-draft";
import {
  saveHireDraft,
  submitHireAndInvite,
} from "../../common/hire-submission";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { scrollToTop } from "@/utils/utils";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import {
  selectBusinessId,
  selectKybData,
} from "@/utils/lib/store/business-store/businessSlice";
import {
  employeeCompanyFullSchema,
  type EmployeeCompanyFullType,
} from "@/utils/lib/form-validation/employee-company-validation";
import { initialValues } from "./employee-defaults";
import {
  mapHireToFormValues,
  buildDraftPayload,
  buildPayload,
} from "./employee-mappers";
import { buildOnboardingDocuments } from "./employee-documents";
import { getEmployeeSteps } from "./employee-steps";
export function useEmployeeOnboarding() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: draftId } = useParams<{ id?: string }>();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;
  const businessDetails = useSelector(selectKybData);
  const employmentEntity: "business" | "rolla" =
    location.pathname === teamRoutes.rollaEntity ||
    location.pathname === teamRoutes.legacyRollaEntity ||
    location.pathname.startsWith(`${teamRoutes.rollaEntity}/`)
      ? "rolla"
      : ((location.state as { employmentEntity?: "business" | "rolla" })
          ?.employmentEntity ?? "business");

  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  // Tracks the hire this wizard is writing to — seeded from the route when
  // resuming a draft, or set once createHire succeeds so a retry after a
  // failed sendInvitation (e.g. a network blip) only retries the invitation
  // instead of creating a second hire / hitting the duplicate-email 409.
  const [hireId, setHireId] = useState<string | null>(draftId ?? null);

  const methods = useForm<EmployeeCompanyFullType>({
    resolver: zodResolver(employeeCompanyFullSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit, reset } = methods;
  const steps = getEmployeeSteps(
    employmentEntity,
    businessDetails.business_name,
  );
  const step = steps[activeStep];
  const isCompanyCompensation =
    employmentEntity === "business" && step.id === "compensation";
  const isCompanyDocumentation =
    employmentEntity === "business" && step.id === "documents";
  const isCompanyReview =
    employmentEntity === "business" && step.id === "review";
  const isRollaReview = employmentEntity === "rolla" && step.id === "review";
  const isCompanyDesignStep =
    isCompanyCompensation || isCompanyDocumentation || isCompanyReview;

  const isLoadingDraft = useHireDraft(
    draftId,
    businessId,
    reset,
    mapHireToFormValues,
  );

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  const handleNext = async () => {
    const fieldsToValidate = step.fields;
    const isValid = await trigger(fieldsToValidate);
    if (!isValid) return;

    if (isLastStep) {
      handleSubmit(onSubmit)();
    } else {
      setActiveStep((prev) => prev + 1);
      scrollToTop("dashboard-scroll-container");
    }
  };

  const handleBack = () => {
    if (isFirstStep) {
      navigate(draftId ? teamRoutes.onboarding : teamRoutes.selectEntity);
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
      const onboardingDocuments = await buildOnboardingDocuments(
        data,
        businessId,
      );
      const payload = buildDraftPayload(
        data,
        employmentEntity,
        onboardingDocuments,
      );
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

  const onSubmit = async (data: EmployeeCompanyFullType) => {
    if (!businessId) return;
    setIsSubmitting(true);
    try {
      const documents = await buildOnboardingDocuments(data, businessId);
      const payload = buildPayload(data, employmentEntity, documents);
      await submitHireAndInvite(businessId, hireId, payload, setHireId);
      setShowSuccess(true);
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
  };
}
