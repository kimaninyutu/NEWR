import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHireDraft } from "../../hooks/use-hire-draft";
import {
  saveHireDraft,
  submitHire,
  sendHireInvitation,
} from "../../common/hire-submission";
import { useCallback, useEffect, useRef, useState } from "react";
import { hiringService } from "@/api/services/hiring.service";
import {
  buildHireSignature,
  type SigningDetails,
} from "../../common/hire-signature";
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
import {
  readDraftStep,
  resumeDraftStep,
  showDraftInAddressBar,
  useDraftAutosave,
} from "../../common/use-draft-autosave";
export function useContractorOnboarding(contractorType: ContractorType) {
  const metadata = useHiringMetadata();
  const [resolvedContractorType, setResolvedContractorType] =
    useState(contractorType);
  const navigate = useNavigate();
  const { id: draftId } = useParams<{ id?: string }>();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;

  const [activeStep, setActiveStep] = useState(0);
  const [isCoverage, setIsCoverage] = useState(false);
  // Every stage starts at the top. Runs after the new step has rendered, so
  // autofocus or layout changes in the incoming step can't leave it mid-page.
  useEffect(() => {
    scrollToTop("dashboard-scroll-container");
  }, [activeStep, isCoverage]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [signatureSaved, setSignatureSaved] = useState(false);
  const busy = useRef(false);
  // Autosave only ever writes drafts: once the hire is submitted, going back
  // and pressing Next must not save over it.
  const hireStatus = useRef("draft");
  // The stage the address bar pointed at, e.g. after a session timeout.
  const [savedStep] = useState(readDraftStep);
  const onDraftLoaded = useCallback(
    (hire: Hire) => {
      hireStatus.current = hire.status;
      const type = hire.contractor?.type ?? contractorType;
      setResolvedContractorType(type);
      setSignatureSaved(!!hire.agreement?.client_signature);
      if (hire.status === "submitted") setActiveStep(5);
      else if (hire.status === "draft")
        setActiveStep(resumeDraftStep(getContractorSteps(type), savedStep));
    },
    [contractorType, savedStep],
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
  const steps = getContractorSteps(resolvedContractorType, hireId);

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
      teamRoutes.contractorDraft.replace(":id", hireId),
      activeStep,
    );
  }, [hireId, activeStep, draft.loading, draft.error]);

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
    if (isSubmitting || isSavingDraft || busy.current) return;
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
      if (
        methods.getValues("agreement_type") === "standard" &&
        (!methods.getValues("agreement_signature") || !signatureSaved)
      ) {
        methods.setError("agreement_signature", {
          type: "required",
          message: "Review and sign the agreement to continue",
        });
        scrollToTop("dashboard-scroll-container");
        return;
      }
      if (!hireId) return;
      busy.current = true;
      setIsSubmitting(true);
      try {
        await sendHireInvitation(hireId, businessId);
        setShowSuccess(true);
      } catch (error) {
        reportError(error);
      } finally {
        busy.current = false;
        setIsSubmitting(false);
      }
    } else if (steps[activeStep].id === "review") {
      await handleSubmit(onSubmit, (errors) => {
        const invalidStep = steps.findIndex(({ fields }) =>
          fields.some((field) => errors[field]),
        );
        if (invalidStep >= 0) setActiveStep(invalidStep);
        scrollToTop("dashboard-scroll-container");
      })();
    } else {
      autosave();
      // Coverage step disabled for now.
      // if (steps[activeStep].id === "compliance") {
      //   setIsCoverage(true);
      // } else {
      setActiveStep((prev) => prev + 1);
      // }
      scrollToTop("dashboard-scroll-container");
    }
  };

  const handleBack = () => {
    if (busy.current || isSubmitting || isSavingDraft) return;
    if (isCoverage) {
      setIsCoverage(false);
      scrollToTop("dashboard-scroll-container");
      return;
    }
    // Coverage step disabled for now.
    // if (steps[activeStep].id === "review") {
    //   setActiveStep((prev) => prev - 1);
    //   setIsCoverage(true);
    //   scrollToTop("dashboard-scroll-container");
    //   return;
    // }
    if (isFirstStep) {
      navigate(draftId ? teamRoutes.onboarding : teamRoutes.selectContractor);
      return;
    }
    setActiveStep((prev) => prev - 1);
    scrollToTop("dashboard-scroll-container");
  };

  // Jump back to a step already passed (from the progress knobs). Forward
  // jumps aren't allowed because handleNext validates each step on the way.
  const goToStep = (index: number) => {
    if (busy.current || isSubmitting || isSavingDraft) return;
    if (index < 0 || index >= activeStep) return;
    setIsCoverage(false);
    setActiveStep(index);
    scrollToTop("dashboard-scroll-container");
  };

  const persistDraft = async (data: ContractorFullType) => {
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
    // Device assignments can't be saved on a draft yet (see Save draft).
    if (data.devices?.length) return;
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

  const onSubmit = async (data: ContractorFullType) => {
    if (!businessId || busy.current) return;
    busy.current = true;
    setIsSubmitting(true);
    try {
      await settle();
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
      await submitHire(
        businessId,
        hireIdRef.current,
        payload,
        rememberHireId,
      );
      hireStatus.current = "submitted";
      setSignatureSaved(false);
      methods.setValue("agreement_signature", undefined);
      setActiveStep(steps.findIndex(({ id }) => id === "signature"));
      scrollToTop("dashboard-scroll-container");
    } catch (err) {
      console.error(err);
      reportError(err);
    } finally {
      busy.current = false;
      setIsSubmitting(false);
    }
  };

  async function signAgreement(signature: SigningDetails) {
    if (!hireId || !businessId)
      throw new Error("Save the hire before signing.");
    if (busy.current)
      throw new Error("Please wait for the current request to finish.");
    busy.current = true;
    setIsSubmitting(true);
    try {
      const payload = await buildHireSignature(signature, hireId, businessId);
      await hiringService.signAgreement(hireId, payload, businessId);
      setSignatureSaved(true);
    } finally {
      busy.current = false;
      setIsSubmitting(false);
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
    isLoadingDraft: draft.loading,
    draftError: draft.error,
    retryDraft: draft.retry,
    closeSuccess,
    countryConfiguration,
    hireId,
    signAgreement,
    resolvedContractorType,
  };
}
