import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDraft } from "../../hooks/use-hire-draft";
import {
  saveHireDraft,
  submitHireAndInvite,
  submitHire,
} from "../../common/hire-submission";
import { useCallback, useEffect, useRef, useState } from "react";
import { hiringService } from "@/api/services/hiring.service";
import type { Hire, HireDepartment } from "@/utils/lib/types/hiring.types";
import {
  buildHireSignature,
  type SigningDetails,
} from "../../common/hire-signature";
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
import {
  readDraftStep,
  resumeDraftStep,
  showDraftInAddressBar,
  useDraftAutosave,
} from "../../common/use-draft-autosave";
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
  // Every stage starts at the top. Runs after the new step has rendered, so
  // autofocus or layout changes in the incoming step can't leave it mid-page.
  useEffect(() => {
    scrollToTop("dashboard-scroll-container");
  }, [activeStep]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [serverHire, setServerHire] = useState<Hire | null>(null);
  const [departments, setDepartments] = useState<HireDepartment[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);
  // Autosave only ever writes drafts: once the hire is submitted, going back
  // and pressing Next must not save over it.
  const hireStatus = useRef("draft");
  // The stage the address bar pointed at, e.g. after a session timeout.
  const [savedStep] = useState(readDraftStep);
  const onDraftLoaded = useCallback(
    (hire: Hire) => {
      hireStatus.current = hire.status;
      setServerHire(hire);
      if (employmentEntity === "rolla" && hire.status !== "draft")
        setActiveStep(5);
      else if (hire.status === "draft")
        setActiveStep(
          resumeDraftStep(getEmployeeSteps(employmentEntity), savedStep),
        );
    },
    [employmentEntity, savedStep],
  );
  // Tracks the hire this wizard is writing to — seeded from the route when
  // resuming a draft, or set once createHire succeeds so a retry after a
  // failed sendInvitation (e.g. a network blip) only retries the invitation
  // instead of creating a second hire / hitting the duplicate-email 409.
  const [hireId, setHireId] = useState<string | null>(draftId ?? null);
  // Read by saves that start before the state update re-renders.
  const hireIdRef = useRef(hireId);
  const rememberHireId = (id: string) => {
    hireIdRef.current = id;
    setHireId(id);
  };

  const methods = useForm<EmployeeCompanyFullType>({
    resolver: zodResolver(getEmployeeCompanyFullSchema(metadata)),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit, reset } = methods;
  const country = useWatch({ control: methods.control, name: "country" });
  const countryConfiguration = useHireCountryConfiguration(country);
  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    hiringService
      .getDepartments(businessId)
      .then(({ data }) => {
        if (!cancelled) setDepartments(data.data.departments);
      })
      .catch((error) => {
        if (!cancelled) showError(getErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [businessId, showError]);

  useEffect(() => {
    const department = methods.getValues("department")?.trim();
    if (!department || methods.getValues("department_id")) return;
    const match = departments.find(
      (item) => item.name.toLowerCase() === department.toLowerCase(),
    );
    if (match) {
      methods.setValue("department_id", match.id, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [departments, methods]);

  const addDepartment = useCallback(async (name: string) => {
    const department = name.trim();
    if (!department) return null;
    const existing = departments.find(
      (item) => item.name.toLowerCase() === department.toLowerCase(),
    );
    if (existing) return existing;
    try {
      const response = await hiringService.createDepartment(
        department,
        businessId,
      );
      const created = response.data.data.department;
      setDepartments((current) =>
        current.some((item) => item.id === created.id)
          ? current
          : [...current, created],
      );
      return created;
    } catch (error) {
      showError(getErrorMessage(error));
      return null;
    }
  }, [businessId, departments, showError]);
  const steps = getEmployeeSteps(employmentEntity, departments, addDepartment);
  const step = steps[activeStep];
  const isCompanyCompensation =
    employmentEntity === "business" && step.id === "compensation";
  const isCompanyDocumentation =
    employmentEntity === "business" && step.id === "documents";
  const isCompanyReview =
    employmentEntity === "business" && step.id === "review";
  const isRollaReview = employmentEntity === "rolla" && step.id === "addendum";
  const isCompanyDesignStep =
    isCompanyCompensation || isCompanyDocumentation || isCompanyReview;

  const draft = useHireDraft(
    draftId,
    businessId,
    reset,
    mapHireToFormValues,
    onDraftLoaded,
  );
  // Keep the draft and its stage in the address bar. Waits for the draft to
  // load, so the stage being resumed isn't overwritten with Stage 1.
  useEffect(() => {
    if (!hireId || draft.loading || draft.error) return;
    showDraftInAddressBar(
      (employmentEntity === "rolla"
        ? teamRoutes.rollaDraft
        : teamRoutes.companyDraft
      ).replace(":id", hireId),
      activeStep,
    );
  }, [hireId, activeStep, employmentEntity, draft.loading, draft.error]);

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
    if (isSubmitting || isSavingDraft || busy.current) return;
    if (country && !countryConfiguration.data) {
      showError(
        countryConfiguration.error || "Wait for country settings to load",
      );
      setActiveStep(0);
      return;
    }
    const fieldsToValidate = step.fields;
    const isValid = await trigger(fieldsToValidate, { shouldFocus: true });
    if (!isValid) return;

    if (step.id === "review") {
      await handleSubmit(onSubmit, (errors) => {
        const index = steps.findIndex((step) =>
          step.fields.some((field) => !!errors[field]),
        );
        if (index >= 0) setActiveStep(index);
        scrollToTop("dashboard-scroll-container");
      })();
    } else {
      autosave();
      setActiveStep((prev) => prev + 1);
      scrollToTop("dashboard-scroll-container");
    }
  };

  const handleBack = () => {
    if (busy.current || isSubmitting || isSavingDraft) return;
    if (step.id === "addendum") {
      navigate(teamRoutes.onboarding);
      return;
    }
    if (isFirstStep) {
      navigate(draftId ? teamRoutes.onboarding : teamRoutes.selectEntity);
      return;
    }
    setActiveStep((prev) => prev - 1);
    scrollToTop("dashboard-scroll-container");
  };

  // Jump back to a step already passed (from the progress knobs). Not allowed
  // on the addendum step: the hire is already submitted by then.
  const goToStep = (index: number) => {
    if (busy.current || isSubmitting || isSavingDraft) return;
    if (step.id === "addendum") return;
    if (index < 0 || index >= activeStep) return;
    setActiveStep(index);
    scrollToTop("dashboard-scroll-container");
  };

  const persistDraft = async (data: EmployeeCompanyFullType) => {
    const onboardingDocuments = await buildOnboardingDocuments(
      data,
      businessId,
    );
    const payload = buildDraftPayload(
      data,
      employmentEntity,
      onboardingDocuments,
    );
    const savedHireId = await saveHireDraft(
      businessId,
      hireIdRef.current,
      payload,
    );
    // The address bar follows from the effect above.
    if (!hireIdRef.current) rememberHireId(savedHireId);
  };

  const { autosave, settle } = useDraftAutosave(async () => {
    if (!businessId || hireStatus.current !== "draft") return;
    const data = methods.getValues();
    // The same limits as Save draft: devices and non-fixed deductions
    // can't be saved on a draft yet.
    if (
      data.devices?.length ||
      data.deductions?.some(
        (item) =>
          item.employee.calculation !== "fixed" ||
          (item.company && item.company.calculation !== "fixed"),
      )
    )
      return;
    await persistDraft(data);
  });

  const handleSaveDraft = async () => {
    if (!businessId || isSavingDraft || isSubmitting || busy.current) return;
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
      await settle();
      await persistDraft(data);
      navigate(teamRoutes.onboarding);
    } catch (err) {
      console.error(err);
      reportError(err);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const onSubmit = async (data: EmployeeCompanyFullType) => {
    if (!businessId || busy.current) return;
    busy.current = true;
    setIsSubmitting(true);
    try {
      await settle();
      const documents = await buildOnboardingDocuments(data, businessId);
      const payload = buildPayload(data, employmentEntity, documents);
      if (employmentEntity === "rolla") {
        const hire = await submitHire(
          businessId,
          hireIdRef.current,
          payload,
          rememberHireId,
        );
        hireStatus.current = hire.status;
        setServerHire(hire);
        setActiveStep(5);
        scrollToTop("dashboard-scroll-container");
      } else {
        await submitHireAndInvite(
          businessId,
          hireIdRef.current,
          payload,
          rememberHireId,
        );
        hireStatus.current = "submitted";
        setShowSuccess(true);
      }
    } catch (err) {
      console.error(err);
      reportError(err);
    } finally {
      busy.current = false;
      setIsSubmitting(false);
    }
  };

  async function refreshHire() {
    if (!hireId || refreshing) return;
    setRefreshing(true);
    try {
      const response = await hiringService.getHire(hireId, businessId);
      setServerHire(response.data.data.hire);
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setRefreshing(false);
    }
  }

  async function signAddendum(details: SigningDetails) {
    if (!hireId || busy.current) throw new Error("Please wait before signing.");
    busy.current = true;
    try {
      const signature = await buildHireSignature(
        details,
        hireId,
        businessId,
        true,
      );
      const response = await hiringService.signAddendum(
        hireId,
        signature,
        businessId,
      );
      // Signing the addendum sends the invitation; never call /invitation again.
      if (
        !["invited", "onboarding", "pending_review", "active"].includes(
          response.data.data.hire.status,
        )
      )
        throw new Error(
          "The addendum was processed. Refresh the hire to confirm its invitation status.",
        );
    } catch (error) {
      // Signing queues the invitation. Check server state after a lost response.
      try {
        const { data } = await hiringService.getHire(hireId, businessId);
        if (
          ["invited", "onboarding", "pending_review", "active"].includes(
            data.data.hire.status,
          )
        )
          return;
      } catch {
        /* Preserve the signing error. */
      }
      throw error;
    } finally {
      busy.current = false;
    }
  }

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
    goToStep,
    handleSaveDraft,
    isSubmitting,
    isSavingDraft,
    showSuccess,
    isLoadingDraft: draft.loading,
    draftError: draft.error,
    retryDraft: draft.retry,
    closeSuccess,
    countryConfiguration,
    addendumProps: {
      hire: serverHire,
      businessId,
      companyName: businessDetails.business_name,
      refreshing,
      onRefresh: refreshHire,
      onSign: signAddendum,
      onDone: () => navigate(teamRoutes.onboarding),
    },
    nextLabel:
      employmentEntity === "rolla" && step.id === "review"
        ? "Submit for Quote"
        : undefined,
  };
}
