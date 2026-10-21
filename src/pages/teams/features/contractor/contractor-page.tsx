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
import {} from "@/utils/lib/hiring-form-utils";
import type { CreateContractorHireRequest } from "@/utils/lib/types/hiring.types";

import {
  getContractorFullSchema,
  type ContractorFullType,
  CONTRACTOR_STEP_FIELDS,
} from "@/utils/lib/form-validation/contractor-validation";

import PersonalDetailsStep from "./components/personal-details-step";
import ContractDetailsStep from "./components/contract-details-step";
import PaymentStep from "./components/payment-step";
import ComplianceStep from "./components/compliance-step";
import ReviewStep from "./components/review-step";
import Button from "@/components/shared/form/button";
import {
  buildDraftPayload,
  initialValues,
  mapHireToFormValues,
  resolveDocuments,
  STEP_HEADINGS,
  STEP_WIDTHS,
  STEPS,
  stripCommas,
  type ContractorType,
} from "./components/contractor-utils";

type ContractorPageProps = {
  contractorType?: ContractorType;
};

const ContractorPage = ({
  contractorType = "individual",
}: ContractorPageProps) => {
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
    resolver: zodResolver(getContractorFullSchema(contractorType)),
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
    const isValid = await trigger(fieldsToValidate, { shouldFocus: true });
    if (!isValid) return;

    if (isLastStep) {
      await handleSubmit(onSubmit, (errors) => {
        const invalidStep = CONTRACTOR_STEP_FIELDS.findIndex((fields) =>
          fields.some((field) => errors[field]),
        );
        if (invalidStep >= 0) setActiveStep(invalidStep);
        scrollToTop("dashboard-scroll-container");
      })();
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
        return <PersonalDetailsStep contractorType={contractorType} />;
      case 1:
        return <ContractDetailsStep />;
      case 2:
        return <PaymentStep />;
      case 3:
        return <ComplianceStep />;
      case 4:
        return <ReviewStep contractorType={contractorType} />;
      default:
        return <PersonalDetailsStep contractorType={contractorType} />;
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
        <div className="flex items-center justify-between gap-4 relative mx-auto mb-10 overflow-x-auto pb-2">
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

        <div className="text-center mb-6 px-4">
          <h1 className="text-xl font-semibold text-[#1D1A27]">{title}</h1>
          <p className="text-xs text-[#514A68] mt-2">{sub}</p>
        </div>

        <div
          className={`bg-white border border-[#EBEBEF] rounded-[2px] p-5 mx-auto ${STEP_WIDTHS[activeStep]}`}
        >
          {renderStep()}
        </div>

        <div
          className={`flex items-center gap-6 mt-8 mx-auto ${STEP_WIDTHS[activeStep]}`}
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
