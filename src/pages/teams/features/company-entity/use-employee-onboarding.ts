import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDraft } from "../../hooks/use-hire-draft";
import {
  saveHireDraft,
  submitHireAndInvite,
} from "../../common/hire-submission";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import {
  useHiringMetadata,
  useHireCountryConfiguration,
} from "../../hooks/hiring-form-context";
import {
  applyHireFormErrors,
  employeeErrorField,
} from "../../common/hire-form-errors";
import { zodResolver } from "@hookform/resolvers/zod";
import { scrollToTop } from "@/utils/utils";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import {
  selectBusinessId,
  selectKybData,
} from "@/utils/lib/store/business-store/businessSlice";
import {
  getEmployeeCompanyFullSchema,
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
  const metadata = useHiringMetadata();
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
    resolver: zodResolver(getEmployeeCompanyFullSchema(metadata)),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit, reset } = methods;
  const country = useWatch({ control: methods.control, name: "country" });
  const countryConfiguration = useHireCountryConfiguration(country);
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

  const draft = useHireDraft(draftId, businessId, reset, mapHireToFormValues);

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;
  const reportError = (error: unknown) => {
    const paths = applyHireFormErrors(error, methods.setError, (field) =>
      employeeErrorField(
        field,
        methods.getValues("fixed_allowances")?.length ?? 0,
      ),
    );
    const index = steps.findIndex((step) =>
      step.fields.some((field) =>
        paths.some((path) => path === field || path.startsWith(`${field}.`)),
      ),
    );
    if (index >= 0) setActiveStep(index);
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
    const fieldsToValidate = step.fields;
    const isValid = await trigger(fieldsToValidate);
    if (!isValid) return;

    if (isLastStep) {
      await handleSubmit(onSubmit, (errors) => {
        const index = steps.findIndex((step) =>
          step.fields.some((field) => !!errors[field]),
        );
        if (index >= 0) setActiveStep(index);
        scrollToTop("dashboard-scroll-container");
      })();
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
      if (
        data.deductions?.some(
          (item) =>
            item.employee.calculation !== "fixed" ||
            (item.company && item.company.calculation !== "fixed"),
        )
      ) {
        methods.setError("deductions", {
          type: "server",
          message: "Only fixed deduction amounts can be saved",
        });
        setActiveStep(2);
        return;
      }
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
      reportError(err);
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
    isLoadingDraft: draft.loading,
    draftError: draft.error,
    retryDraft: draft.retry,
    closeSuccess,
    countryConfiguration,
  };
}
