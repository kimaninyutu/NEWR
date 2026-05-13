import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import BusinessInfo from "./business-info";
import ClientInfo from "./client-info";
import InvoiceDetails from "./invoice-details";
import ServiceDetails from "./service-details";
import ReviewInvoice from "./review-invoice";

const steps = [
  "Business Info",
  "Client Info",
  "Invoice Details",
  "Service Details",
  "Review",
];

const NewInvoice = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return <BusinessInfo nextStep={() => setActiveStep(1)} />;
      case 1:
        return (
          <ClientInfo
            nextStep={() => setActiveStep(2)}
            prevStep={() => setActiveStep(0)}
          />
        );
      case 2:
        return (
          <InvoiceDetails
            nextStep={() => setActiveStep(3)}
            prevStep={() => setActiveStep(1)}
          />
        );
      case 3:
        return (
          <ServiceDetails
            nextStep={() => setActiveStep(4)}
            prevStep={() => setActiveStep(2)}
          />
        );
      case 4:
        return (
          <ReviewInvoice
            prevStep={() => setActiveStep(3)}
            nextStep={() => {
              // TODO: Submit logic
              navigate("/invoices");
            }}
          />
        );
      default:
        return <BusinessInfo nextStep={() => setActiveStep(0)} />;
    }
  };

  return (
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

      <div className="mt-10 ">
        {/* Stepper */}
        <div className="flex items-center justify-between mb-10 cursor-pointer">
          {steps.map((step, index) => {
            const isActive = index === activeStep;
            const isCompleted = index < activeStep;
            return (
              <div
                key={step}
                onClick={() => setActiveStep(index)}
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
        <div className="w-full md:max-w-3xl mx-auto">{renderStep()}</div>
      </div>
    </>
  );
};

export default NewInvoice;
