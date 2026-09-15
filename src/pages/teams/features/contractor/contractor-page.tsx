import { useState } from "react";
import { useNavigate } from "react-router";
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
import type {
  CreateContractorHireRequest,
  HireDocumentInput,
  HireDraftInput,
} from "@/utils/lib/types/hiring.types";

import {
  contractorFullSchema,
  type ContractorFullType,
  CONTRACTOR_STEP_FIELDS,
  DOCUMENT_CATEGORIES,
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

const buildDraftPayload = (data: ContractorFullType): HireDraftInput => {
  const hasCompensation = !!data.pay_rate || !!data.pay_rate_currency;
  const stateName = data.state
    ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
      data.state)
    : undefined;

  return {
    worker_type: "contractor",
    full_name: data.full_name || undefined,
    email: data.email || undefined,
    phone: data.phone || undefined,
    country: data.country || undefined,
    state_province: stateName,
    city: data.city || undefined,
    job_title: data.job_title || undefined,
    job_description: data.job_description || undefined,
    start_date: data.start_date || undefined,
    end_date: data.end_date || undefined,
    compensation: hasCompensation
      ? {
          amount: data.pay_rate ? stripCommas(data.pay_rate) : undefined,
          currency: data.pay_rate_currency || undefined,
          pay_frequency: data.pay_frequency || undefined,
          rate_type: data.rate_type || undefined,
          payment_terms: {
            payment_due: data.payment_due || undefined,
            first_payment_date: data.first_payment_date || undefined,
            first_payment_type: data.first_payment_amount_type ?? undefined,
            first_payment_amount:
              data.first_payment_amount_type === "custom"
                ? data.custom_payment_amount
                  ? stripCommas(data.custom_payment_amount)
                  : undefined
                : undefined,
          },
        }
      : undefined,
  };
};

const ContractorPage = () => {
  const navigate = useNavigate();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;

  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  // Set once createHire succeeds so a retry after a failed sendInvitation
  // (e.g. a network blip) only retries the invitation instead of creating a
  // second hire / hitting the duplicate-email 409.
  const [createdHireId, setCreatedHireId] = useState<string | null>(null);

  const methods = useForm<ContractorFullType>({
    resolver: zodResolver(contractorFullSchema),
    defaultValues: initialValues,
    mode: "onTouched",
  });

  const { trigger, handleSubmit } = methods;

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
      navigate("/teams/create");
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
      const payload = buildDraftPayload(data);
      await hiringService.saveDraft(payload, businessId);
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
      let hireId = createdHireId;

      if (!hireId) {
        const documents: HireDocumentInput[] = [];

        if (data.contract_agreement_file instanceof File) {
          documents.push(
            await hiringService.uploadDocument(
              data.contract_agreement_file,
              DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
              businessId,
            ),
          );
        }
        if (
          data.require_compliance_document &&
          data.compliance_document_file instanceof File
        ) {
          documents.push(
            await hiringService.uploadDocument(
              data.compliance_document_file,
              DOCUMENT_CATEGORIES.COMPLIANCE,
              businessId,
            ),
          );
        }
        if (data.additional_documents_file instanceof File) {
          documents.push(
            await hiringService.uploadDocument(
              data.additional_documents_file,
              DOCUMENT_CATEGORIES.ADDITIONAL,
              businessId,
            ),
          );
        }

        const stateName = data.state
          ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
            data.state)
          : undefined;

        const payload: CreateContractorHireRequest = {
          worker_type: "contractor",
          full_name: data.full_name,
          email: data.email,
          phone: data.phone,
          country: data.country,
          state_province: stateName,
          city: data.city || undefined,
          job_title: data.job_title,
          job_description: data.job_description || undefined,
          start_date: data.start_date,
          end_date: data.end_date || undefined,
          compensation: {
            amount: stripCommas(data.pay_rate),
            currency: data.pay_rate_currency,
            pay_frequency: data.pay_frequency,
            rate_type: data.rate_type,
            payment_terms: {
              payment_due: data.payment_due || undefined,
              first_payment_date: data.first_payment_date || undefined,
              first_payment_type:
                data.first_payment_amount_type ?? "calculated",
              first_payment_amount:
                data.first_payment_amount_type === "custom"
                  ? data.custom_payment_amount
                    ? stripCommas(data.custom_payment_amount)
                    : undefined
                  : undefined,
            },
          },
          documents: documents.length > 0 ? documents : undefined,
        };

        const res = await hiringService.createHire(payload, businessId);
        hireId = res.data.data.hire.hire_id;
        setCreatedHireId(hireId);
      }

      await hiringService.sendInvitation(hireId, businessId);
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

  return (
    <FormProvider {...methods}>
      <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
        <div className="flex items-center justify-between gap-4 relative mx-auto mb-10">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className=" p-2 text-[#363146] hover:bg-gray-200 rounded-full transition-colors cursor-pointer">
            <ArrowLeft />
          </button>

          <div className="flex items-center justify-between w-full">
            {STEPS.map((step, index) => {
              const isCurrent = index === activeStep;
              const isCompleted = index < activeStep;
              return (
                <div
                  key={step}
                  className="flex items-center justify-between gap-2 md:gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                        isCompleted || isCurrent
                          ? "bg-[#3C329D] text-white"
                          : "bg-[#EAEAF2] text-[#8B83A4]"
                      }`}>
                      {isCompleted ? <CheckIcon /> : index + 1}
                    </div>
                    <span
                      className={`text-xs md:text-sm whitespace-nowrap ${
                        isCurrent || isCompleted
                          ? "font-semibold text-[#3C329D]"
                          : "text-[#8B83A4]"
                      }`}>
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
          className={`bg-white border border-[#EBEBEF] rounded p-6 md:p-8 mx-auto ${STEP_WIDTHS[activeStep]}`}>
          {renderStep()}
        </div>

        <div
          className={`flex items-center gap-4 mt-6 mx-auto ${STEP_WIDTHS[activeStep]}`}>
          {isLastStep ? (
            <>
              <Button
                onClick={handleSaveDraft}
                disabled={isSavingDraft}
                className="flex-1"
                color="WHITE">
                {isSavingDraft ? "Saving..." : "Save as Draft"}
              </Button>
              <Button
                onClick={handleNext}
                disabled={isSubmitting}
                className="flex-1">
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
