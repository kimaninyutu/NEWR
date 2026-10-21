import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { State } from "country-state-city";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import { scrollToTop } from "@/utils/utils";
import SuccessModal from "@/components/shared/success-modal";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import {
  reverseStateLookup,
  formatDecimalForForm,
  toDateInputValue,
} from "@/utils/lib/hiring-form-utils";
import type {
  CreateContractorHireRequest,
  Hire,
  HireDocument,
  HireDocumentInput,
  HireDraftInput,
} from "@/utils/lib/types/hiring.types";

import {
  contractorFullSchema,
  type ContractorFullType,
  type ExistingContractorFile,
  CONTRACTOR_STEP_FIELDS,
  DOCUMENT_CATEGORIES,
  isExistingContractorFile,
} from "@/utils/lib/form-validation/contractor-validation";

import PersonalDetailsStep from "./components/personal-details-step";
import ContractDetailsStep from "./components/contract-details-step";
import PaymentStep from "./components/payment-step";
import ComplianceStep from "./components/compliance-step";
import ReviewStep from "./components/review-step";
import Button from "@/components/shared/form/button";

const STEPS = [
  "Personal Details",
  "Contract Details",
  "Payment",
  "Compliance",
  "Review",
];

const STEP_WIDTHS = [
  "max-w-2xl",
  "max-w-2xl",
  "max-w-2xl",
  "max-w-2xl",
  "max-w-3xl",
];

const STEP_HEADINGS = [
  {
    title: "Personal Details",
    sub: "Add basic information to create their profile",
  },
  {
    title: "Contract Details",
    sub: "Enter the job-related information for this employee.",
  },
  {
    title: "Payment",
    sub: "Manage contractor rates, stipends, bonuses, and withholdings.",
  },
  {
    title: "Compliance Documents",
    sub: "Ensure compliance by uploading contractor agreements, and other required documents.",
  },
  {
    title: "Contract Review",
    sub: "Review contract terms and agreements to ensure accuracy",
  },
];

const initialValues: ContractorFullType = {
  full_name: "",
  email: "",
  phone: "",
  country: "",
  state: "",
  city: "",

  job_title: "",
  job_description: "",
  start_date: "",
  end_date: "",

  rate_type: "hourly",
  pay_rate: "",
  pay_rate_currency: "CAD",
  pay_frequency: "monthly",
  payment_due: "Same Day",
  first_payment_date: "",
  first_payment_amount_type: "calculated",
  custom_payment_amount: "",

  contract_agreement_file: null,
  require_compliance_document: false,
  compliance_document_file: null,
  additional_documents_file: null,
};

// Monetary fields are comma-tolerant in the UI/validation but the API
// expects a plain decimal string, so thousands separators must be stripped.
const stripCommas = (value: string) => value.replace(/,/g, "");

const toExistingFile = (
  doc: HireDocument | undefined,
): ExistingContractorFile | null =>
  doc
    ? {
        isExisting: true,
        file_key: doc.file_key,
        file_name: doc.file_name,
        content_type: doc.content_type,
        size_bytes: doc.size_bytes,
      }
    : null;

// Reverses buildDraftPayload/the onSubmit payload — used to pre-fill the
// wizard when resuming a saved draft.
const mapHireToFormValues = (hire: Hire): ContractorFullType => {
  const complianceDoc = hire.documents?.find(
    (d) => d.category === DOCUMENT_CATEGORIES.COMPLIANCE,
  );

  return {
    full_name: hire.full_name ?? "",
    email: hire.email ?? "",
    phone: hire.phone ?? "",
    country: hire.country ?? "",
    state: reverseStateLookup(hire.country, hire.state_province),
    city: hire.city ?? "",

    job_title: hire.job_title ?? "",
    job_description: hire.job_description ?? "",
    start_date: toDateInputValue(hire.start_date),
    end_date: toDateInputValue(hire.end_date),

    rate_type: hire.compensation?.rate_type || "hourly",
    pay_rate: formatDecimalForForm(hire.compensation?.amount),
    pay_rate_currency: hire.compensation?.currency || "CAD",
    pay_frequency: hire.compensation?.pay_frequency || "monthly",
    payment_due: hire.compensation?.payment_terms?.payment_due || "Same Day",
    first_payment_date: toDateInputValue(
      hire.compensation?.payment_terms?.first_payment_date,
    ),
    first_payment_amount_type:
      (hire.compensation?.payment_terms
        ?.first_payment_type as ContractorFullType["first_payment_amount_type"]) ??
      "calculated",
    custom_payment_amount: formatDecimalForForm(
      hire.compensation?.payment_terms?.first_payment_amount,
    ),

    contract_agreement_file: toExistingFile(
      hire.documents?.find(
        (d) => d.category === DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
      ),
    ),
    require_compliance_document: !!complianceDoc,
    compliance_document_file: toExistingFile(complianceDoc),
    additional_documents_file: toExistingFile(
      hire.documents?.find(
        (d) => d.category === DOCUMENT_CATEGORIES.ADDITIONAL,
      ),
    ),
  };
};

const buildDraftPayload = (
  data: ContractorFullType,
  documents: HireDocumentInput[],
): HireDraftInput => {
  const hasCompensation = !!data.pay_rate || !!data.pay_rate_currency;
  const stateName = data.state
    ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
      data.state)
    : null;

  return {
    worker_type: "contractor",
    full_name: data.full_name || undefined,
    email: data.email || undefined,
    phone: data.phone || undefined,
    country: data.country || undefined,
    state_province: stateName,
    city: data.city || null,
    job_title: data.job_title || undefined,
    job_description: data.job_description || null,
    start_date: data.start_date || undefined,
    end_date: data.end_date || null,
    // amount/currency/pay_frequency/rate_type are required once compensation
    // is sent at all, so they still omit-if-blank rather than null — there's
    // no documented way to "clear" a required field, only to leave it unset.
    compensation: hasCompensation
      ? {
          amount: data.pay_rate ? stripCommas(data.pay_rate) : undefined,
          currency: data.pay_rate_currency || undefined,
          pay_frequency: data.pay_frequency || undefined,
          rate_type: data.rate_type || undefined,
          payment_terms: {
            payment_due: data.payment_due || null,
            first_payment_date: data.first_payment_date || null,
            first_payment_type: data.first_payment_amount_type ?? null,
            first_payment_amount:
              data.first_payment_amount_type === "custom"
                ? data.custom_payment_amount
                  ? stripCommas(data.custom_payment_amount)
                  : null
                : null,
          },
        }
      : undefined,
    documents,
  };
};

// Turns a compliance-step field's current value into the API document
// shape — a fresh File is uploaded, an existing reference passes through
// unchanged, and an empty field is omitted.
const resolveDocument = async (
  value: unknown,
  category: string,
  businessId: string,
): Promise<HireDocumentInput | null> => {
  if (value instanceof File) {
    return hiringService.uploadDocument(value, category, businessId);
  }
  if (isExistingContractorFile(value)) {
    return {
      category,
      file_key: value.file_key,
      file_name: value.file_name,
      content_type: value.content_type,
      size_bytes: value.size_bytes,
    };
  }
  return null;
};

// Resolves all three compliance-step fields into the API's document shape —
// shared by the draft-save and submit paths so a draft carries the same
// selected documents as a submitted hire.
const resolveDocuments = async (
  data: ContractorFullType,
  businessId: string,
): Promise<HireDocumentInput[]> =>
  (
    await Promise.all([
      resolveDocument(
        data.contract_agreement_file,
        DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
        businessId,
      ),
      data.require_compliance_document
        ? resolveDocument(
            data.compliance_document_file,
            DOCUMENT_CATEGORIES.COMPLIANCE,
            businessId,
          )
        : Promise.resolve(null),
      resolveDocument(
        data.additional_documents_file,
        DOCUMENT_CATEGORIES.ADDITIONAL,
        businessId,
      ),
    ])
  ).filter((doc): doc is HireDocumentInput => doc !== null);

const ContractorPage = () => {
  const navigate = useNavigate();
  const { id: draftId } = useParams<{ id?: string }>();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;

  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(!!draftId);
  // Tracks the hire this wizard is writing to — seeded from the route when
  // resuming a draft, or set once createHire succeeds so a retry after a
  // failed sendInvitation (e.g. a network blip) only retries the invitation
  // instead of creating a second hire / hitting the duplicate-email 409.
  const [hireId, setHireId] = useState<string | null>(draftId ?? null);

  const methods = useForm<ContractorFullType>({
    resolver: zodResolver(contractorFullSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit, reset } = methods;

  useEffect(() => {
    if (!draftId || !businessId) return;
    let ignore = false;
    const fetchDraft = async () => {
      setIsLoadingDraft(true);
      try {
        const res = await hiringService.getHire(draftId, businessId);
        if (!ignore) reset(mapHireToFormValues(res.data.data.hire));
      } catch (err) {
        if (!ignore) showError(getErrorMessage(err));
      } finally {
        if (!ignore) setIsLoadingDraft(false);
      }
    };
    void fetchDraft();
    return () => {
      ignore = true;
    };
  }, [draftId, businessId, reset, showError]);

  const isLastStep = activeStep === STEPS.length - 1;
  const isFirstStep = activeStep === 0;

  const handleNext = async () => {
    const fieldsToValidate = CONTRACTOR_STEP_FIELDS[activeStep];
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
      navigate(draftId ? "/onboarding" : "/teams/create/contractor");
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
      if (hireId) {
        await hiringService.updateHire(hireId, payload, businessId);
      } else {
        const res = await hiringService.saveDraft(payload, businessId);
        setHireId(res.data.data.hire.hire_id);
      }
      navigate("/onboarding");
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
      let currentHireId = hireId;

      const documents = await resolveDocuments(data, businessId);

      const stateName = data.state
        ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
          data.state)
        : null;

      const payload: CreateContractorHireRequest = {
        worker_type: "contractor",
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        country: data.country,
        state_province: stateName,
        city: data.city || null,
        job_title: data.job_title,
        job_description: data.job_description || null,
        start_date: data.start_date,
        end_date: data.end_date || null,
        compensation: {
          amount: stripCommas(data.pay_rate),
          currency: data.pay_rate_currency,
          pay_frequency: data.pay_frequency,
          rate_type: data.rate_type,
          payment_terms: {
            payment_due: data.payment_due || null,
            first_payment_date: data.first_payment_date || null,
            first_payment_type: data.first_payment_amount_type ?? "calculated",
            first_payment_amount:
              data.first_payment_amount_type === "custom"
                ? data.custom_payment_amount
                  ? stripCommas(data.custom_payment_amount)
                  : null
                : null,
          },
        },
        documents,
      };

      if (currentHireId) {
        await hiringService.updateHire(
          currentHireId,
          { ...payload, status: "submitted" },
          businessId,
        );
      } else {
        const res = await hiringService.createHire(payload, businessId);
        currentHireId = res.data.data.hire.hire_id;
        setHireId(currentHireId);
      }

      await hiringService.sendInvitation(currentHireId, businessId);
      setShowSuccess(true);
    } catch (err) {
      console.error(err);
      showError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return <PersonalDetailsStep />;
      case 1:
        return <ContractDetailsStep />;
      case 2:
        return <PaymentStep />;
      case 3:
        return <ComplianceStep />;
      case 4:
        return <ReviewStep />;
      default:
        return <PersonalDetailsStep />;
    }
  };

  const { title, sub } = STEP_HEADINGS[activeStep];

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
        <div className="flex items-center justify-between gap-4 relative mx-auto mb-10">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className=" p-2 text-[#363146] hover:bg-gray-200 rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft />
          </button>

          <div className="flex items-center justify-between w-full">
            {STEPS.map((step, index) => {
              const isCurrent = index === activeStep;
              const isCompleted = index < activeStep;
              return (
                <div
                  key={step}
                  className="flex items-center justify-between gap-2 md:gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                        isCompleted || isCurrent
                          ? "bg-[#3C329D] text-white"
                          : "bg-[#EAEAF2] text-[#8B83A4]"
                      }`}
                    >
                      {isCompleted ? <CheckIcon /> : index + 1}
                    </div>
                    <span
                      className={`text-xs md:text-sm whitespace-nowrap ${
                        isCurrent || isCompleted
                          ? "font-semibold text-[#3C329D]"
                          : "text-[#8B83A4]"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div className="flex items-center justify-center px-1 md:px-2">
                      <div
                        className={`h-[1.5px] w-6 md:w-8 ${
                          isCompleted ? "bg-[#3C329D]" : "bg-[#DFDFEA]"
                        }`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[#1D1A27]">{title}</h1>
          <p className="text-sm text-[#514A68] mt-1">{sub}</p>
        </div>

        <div
          className={`bg-white border border-[#EBEBEF] rounded p-6 md:p-8 mx-auto ${STEP_WIDTHS[activeStep]}`}
        >
          {renderStep()}
        </div>

        <div
          className={`flex items-center gap-4 mt-6 mx-auto ${STEP_WIDTHS[activeStep]}`}
        >
          {isLastStep ? (
            <>
              <Button
                onClick={handleSaveDraft}
                disabled={isSavingDraft}
                className="flex-1"
                color="WHITE"
              >
                {isSavingDraft ? "Saving..." : "Save as Draft"}
              </Button>
              <Button
                onClick={handleNext}
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? "Submitting..." : "Send Onboarding Invite"}
              </Button>
            </>
          ) : (
            <>
              <Button onClick={handleBack} className="flex-1" color="WHITE">
                {isFirstStep ? "Cancel" : "Back"}
              </Button>
              <Button onClick={handleNext} className="flex-1 ">
                Continue
              </Button>
            </>
          )}
        </div>

        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
            <div className="bg-white rounded-xl w-[400px] p-2 shadow-xl">
              <SuccessModal
                isOpen={showSuccess}
                title="Onboarding Invite Sent"
                message={`You have successfully invited ${methods.getValues("full_name") || "the contractor"}.`}
                buttonText="Done"
                onClose={() => {
                  setShowSuccess(false);
                  navigate("/onboarding");
                }}
              />
            </div>
          </div>
        )}
      </div>
    </FormProvider>
  );
};

export default ContractorPage;
