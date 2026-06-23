import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import BusinessInfo from "./business-info";
import ClientInfo from "./client-info";
import InvoiceDetails from "./invoice-details";
import ServiceDetails from "./service-details";
import ReviewInvoice from "./review-invoice";
import Loading from "@/components/shared/loading";
import SuccessModal from "@/components/shared/success-modal";
import {
  invoiceFullSchema,
  type InvoiceFullType,
  INVOICE_STEP_FIELDS,
} from "@/utils/lib/form-validation/invoice-validation";

const steps = [
  "Business Info",
  "Client Info",
  "Invoice Details",
  "Service Details",
  "Review",
];

const initialValues: InvoiceFullType = {
  // Business Info
  company_name: "",
  business_email: "",
  billing_address: "",
  business_country: "",
  business_state: "",
  business_city: "",
  business_zip_code: "",
  company_logo: null,

  // Client Info
  selected_client_id: "",
  client_name: "",
  client_email: "",
  client_currency: "USD",
  client_address: "",
  client_country: "",
  client_state: "",
  client_city: "",
  client_zip_code: "",
  save_client: false,

  // Invoice Details
  invoice_number: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
  invoice_title: "",
  currency: "USD",
  issue_date: "",
  due_date: "",
  reminder: "none",
  payment_receiving_currencies: [],
  payment_receiving_methods: {},
  deposit_wallet: "",

  // Service Details
  items: [],
  notes: "",
  tax: 0,
  discount: 0,
  subtotal: 0,
  total: 0,
  payment_method: "",
  client_pays_fee: false,
};

const NewInvoice = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const methods = useForm<InvoiceFullType>({
    resolver: zodResolver(invoiceFullSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit } = methods;

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  const handleNext = async () => {
    const fieldsToValidate = INVOICE_STEP_FIELDS[activeStep];
    const isValid = await trigger(fieldsToValidate);

    if (!isValid) return;

    if (isLastStep) {
      handleSubmit(onSubmit)();
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const onSubmit = async (data: InvoiceFullType) => {
    setIsSubmitting(true);
    try {
      // TODO: POST /invoices - Replace with real API call once invoice API is ready
      console.log("Invoice submission data:", data);
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setShowSuccess(true);
    } catch (error) {
      console.error("Failed to submit invoice", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return <BusinessInfo />;
      case 1:
        return <ClientInfo />;
      case 2:
        return <InvoiceDetails />;
      case 3:
        return <ServiceDetails />;
      case 4:
        return <ReviewInvoice />;
      default:
        return <BusinessInfo />;
    }
  };

  return (
    <FormProvider {...methods}>
      <>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-5">
              <span
                onClick={() => navigate("/invoices")}
                className="cursor-pointer"
              >
                <ArrowLeft />
              </span>
              <p className="text-[20px] font-semibold text-[#1D1A27]">
                New Invoice
              </p>
            </div>
            <p className="text-base font-medium text-[#514A68]">
              Create and Send a new invoice
            </p>
          </div>
          <button className="flex items-center gap-2 px-3 py-[7px] rounded transition-colors whitespace-nowrap text-[#363146] bg-[#EEEEF4]">
            Save as Draft
          </button>
        </div>

        <div className="mt-10">
          {/* Stepper */}
          <div className="flex items-center justify-between mb-10 cursor-pointer">
            {steps.map((step, index) => {
              const isActive = index === activeStep;
              const isCompleted = index < activeStep;
              return (
                <div
                  key={step}
                  className="flex items-center flex-1 last:flex-none"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                        isActive || isCompleted
                          ? "bg-[#3C329D] text-white"
                          : "bg-[#F3F4F6] text-[#8B83A4]"
                      }`}
                    >
                      {isCompleted ? <CheckIcon /> : index + 1}
                    </div>
                    <span
                      className={`whitespace-nowrap text-base ${
                        isActive || isCompleted
                          ? "font-semibold text-[#3C329D]"
                          : "text-[#363146]"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex items-center justify-center h-[2px] w-4 mx-4 rounded-full ${
                        isCompleted ? "bg-[#3C329D]" : "bg-[#E5E7EB]"
                      }`}
                    ></div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="w-full md:max-w-3xl mx-auto">
            {renderStep()}

            {/* Navigation Buttons */}
            <div className="flex items-center gap-4 mt-6">
              {!isFirstStep && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 py-2.5 rounded-lg font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#E5E7EB] transition-colors text-sm"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting
                  ? "Submitting..."
                  : isLastStep
                    ? "Send Invoice"
                    : "Continue"}
              </button>
            </div>
          </div>
        </div>

        {isSubmitting && (
          <Loading
            message={`Sending invoice mail to ${methods.getValues("client_name") || "Client"}`}
          />
        )}

        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
            <div className="bg-white rounded-xl w-[400px] p-2 shadow-xl">
              <SuccessModal
                isOpen={showSuccess}
                message={`Your invoice has been successfully sent to ${methods.getValues("client_name") || "Client"}.`}
                title="Invoice sent"
                onClose={() => {
                  setShowSuccess(false);
                  navigate("/invoices");
                }}
              />
            </div>
          </div>
        )}
      </>
    </FormProvider>
  );
};

export default NewInvoice;
