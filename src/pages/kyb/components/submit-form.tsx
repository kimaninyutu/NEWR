import { useState } from "react";
import { useNavigate } from "react-router";

import BusinessDetailsForm from "./business-detail-form";
import BusinessDocuments from "./business-document";
import BusinessOwnersForm from "./business-owners-form";
import KybReview from "./kyb-review";
import Button from "@/components/shared/form/button";
import { CheckIcon } from "@/components/shared/icons";
import Modal from "@/components/shared/modal";
import SuccessModal from "@/components/shared/success-modal";
import {
  businessDetailSchema,
  type BusinessDetailType,
  type BusinessDocumentsType,
  type BusinessOwnerType,
} from "@/utils/lib/form-validation/kyb-validation";

const initialBusinessData: BusinessDetailType = {
  businessName: "",
  registrationNumber: "",
  tradingName: "",
  countryOfIncorporation: "",
  countryOfOperation: "",
  businessEmail: "",
  businessPhoneNumber: "",
  streetAddress: "",
  state: "",
  city: "",
  postalCode: "",
};

const SubmitForm = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] =
    useState<BusinessDetailType>(initialBusinessData);
  const [owners, setOwners] = useState<BusinessOwnerType[]>([]);
  const [documents, setDocuments] = useState<BusinessDocumentsType[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  const handleEdit = (step: number) => {
    setCurrentStep(step);
  };

  const steps = [
    {
      title: "Business Details",
      desc: "Provide your core business information",
      component: (
        <BusinessDetailsForm
          formData={formData}
          setFormData={setFormData}
          errors={errors}
        />
      ),
    },
    {
      title: "Business Owners Details",
      desc: "Add individuals who own or control the business",
      component: (
        <BusinessOwnersForm
          owners={owners}
          setOwners={setOwners}
          errors={errors}
        />
      ),
    },
    {
      title: "Business Documents",
      desc: "Upload official business registration and licensing documents",
      component: (
        <BusinessDocuments
          documents={documents}
          setDocuments={setDocuments}
          errors={errors}
        />
      ),
    },
    {
      title: "Review and Submit",
      desc: "Review your information before submitting for verification",
      component: (
        <KybReview
          formData={formData}
          owners={owners}
          documents={documents}
          onEdit={handleEdit}
        />
      ),
    },
  ];

  const totalSteps = steps.length;
  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = () => {
    setErrors({});

    // Step-by-step validation
    if (currentStep === 0) {
      const result = businessDetailSchema.safeParse(formData);
      if (!result.success) {
        const fieldErrors: Record<string, string> = {};
        result.error.issues.forEach((issue) => {
          fieldErrors[issue.path[0] as string] = issue.message;
        });
        setErrors(fieldErrors);
        return;
      }
    } else if (currentStep === 1) {
      if (owners.length === 0) {
        setErrors({ owners: "At least one owner is required" });
        return;
      }
    } else if (currentStep === 2) {
      if (documents.length === 0) {
        setErrors({ documents: "At least one document is required" });
        return;
      }
    }

    if (isLastStep) {
      navigate("/auth/kyb-review");
      console.log(
        formData,
        "form data",
        owners,
        "owners",
        documents,
        "documents",
      );
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  return (
    <div className="space-y-8 mt-6">
      <div className="flex items-center justify-center w-full mb-8">
        {steps.map((_, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          return (
            <div key={index} className="flex items-center">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  isActive || isCompleted
                    ? "bg-[#3C329D] text-white"
                    : "bg-[#F3F4F6] text-[#8B83A4]"
                }`}>
                {isCompleted ? <CheckIcon /> : index + 1}
              </div>

              {index < totalSteps - 1 && (
                <div className="w-8 mx-4 border-t border-[#EEEEF4]"></div>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-6">
        <h1 className="text-xl font-bold text-[#1D1A27] mb-1">
          {steps[currentStep].title}
        </h1>
        <p className="text-sm text-[#514A68] mb-8">{steps[currentStep].desc}</p>

        <div className="mb-8">{steps[currentStep].component}</div>

        <div className="flex items-center gap-4 w-full">
          {!isFirstStep && (
            <Button
              variant="SECONDARY"
              type="button"
              className="w-full bg-[#F3F3F3] text-[#1D1A27] border-none"
              onClick={handleBack}>
              Back
            </Button>
          )}

          <Button className="w-full" type="button" onClick={handleNext}>
            {isLastStep ? "Submit" : "Continue"}
          </Button>
        </div>
      </div>

      <Modal isOpen={showSuccess} onClose={() => setShowSuccess(false)}>
        <SuccessModal
          title="KYB Submitted"
          message="Your business verification documents have been submitted successfully."
          isOpen={showSuccess}
          onClose={() => {
            setShowSuccess(false);
            navigate("/");
          }}
        />
      </Modal>
    </div>
  );
};

export default SubmitForm;
