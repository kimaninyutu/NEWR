import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import { scrollToTop } from "@/utils/utils";
import SuccessModal from "@/components/shared/success-modal";

import {
  contractorFullSchema,
  type ContractorFullType,
  CONTRACTOR_STEP_FIELDS,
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

  job_title: "",
  department: "",
  manager: "",
  job_description_file: null,
  employment_type: "full_time",
  start_date: "",
  end_date: "",
  work_type: "physical",
  employee_id: "",
  working_hours_per_week: "40",
  working_days: "Monday-Friday",
  daily_start_time: "09:00",
  daily_end_time: "17:00",

  contract_type: "hourly",
  pay_rate: "",
  pay_rate_currency: "CAD",
  pay_frequency: "monthly",
  payment_due: "same_day",
  first_payment_date: "",
  first_payment_amount_type: "calculated",
  custom_payment_amount: "",
  tools_and_devices: [],

  contract_agreement_file: null,
  require_compliance_document: false,
  additional_documents_file: null,
};

const ContractorPage = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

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

  const handleSaveDraft = () => {
    const data = methods.getValues();
    console.log("Draft saved:", data);
    navigate("/teams");
  };

  const onSubmit = async (data: ContractorFullType) => {
    setIsSubmitting(true);
    try {
      console.log("Contractor onboarding payload:", data);
      setShowSuccess(true);
    } catch (err) {
      console.error(err);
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
                className="flex-1"
                color="WHITE">
                Save as Draft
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
                  navigate("/teams");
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
