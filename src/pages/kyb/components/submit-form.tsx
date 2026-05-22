/* eslint-disable no-useless-assignment */
import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import BusinessDetailsForm from "./business-detail-form";
import BusinessDocuments from "./business-document";
import BusinessOwnersForm from "./business-owners-form";
import KybReview from "./kyb-review";
import Button from "@/components/shared/form/button";
import { CheckIcon } from "@/components/shared/icons";
import {
  kybFullSchema,
  type KybFullType,
} from "@/utils/lib/form-validation/kyb-validation";

const initialBusinessData: Partial<KybFullType> = {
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
  owners: [],
  documents: [],
};

const SubmitForm = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  const methods = useForm<KybFullType>({
    resolver: zodResolver(kybFullSchema),
    defaultValues: initialBusinessData as KybFullType,
    mode: "onChange",
  });

  const {
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = methods;

  const formData = watch();
  const owners = watch("owners");
  const documents = watch("documents");

  const handleEdit = (step: number) => {
    setCurrentStep(step);
  };

  const steps = [
    {
      title: "Business Details",
      desc: "Provide your core business information",
      component: <BusinessDetailsForm />,
    },
    {
      title: "Business Owners Details",
      desc: "Add individuals who own or control the business",
      component: (
        <BusinessOwnersForm
          owners={owners}
          setOwners={(newOwners) =>
            setValue("owners", newOwners, { shouldValidate: true })
          }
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
          setDocuments={(newDocs) =>
            setValue("documents", newDocs, { shouldValidate: true })
          }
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

  const handleNext = async () => {
    let isStepValid = false;
    if (currentStep === 0) {
      isStepValid = await trigger([
        "businessName",
        "registrationNumber",
        "countryOfIncorporation",
        "countryOfOperation",
        "businessEmail",
        "businessPhoneNumber",
        "streetAddress",
        "state",
        "city",
        "postalCode",
      ]);
    } else if (currentStep === 1) {
      isStepValid = await trigger("owners");
    } else if (currentStep === 2) {
      isStepValid = await trigger("documents");
    } else {
      isStepValid = true; // Review step
    }

    if (isStepValid) {
      if (isLastStep) {
        handleSubmit(onSubmit)();
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }
  };

  const onSubmit = (data: KybFullType) => {
    console.log("Final KYB Data:", data);
    navigate("/auth/kyb-review");
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  return (
    <FormProvider {...methods}>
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
          <p className="text-sm text-[#514A68] mb-8">
            {steps[currentStep].desc}
          </p>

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
      </div>
    </FormProvider>
  );
};

export default SubmitForm;
