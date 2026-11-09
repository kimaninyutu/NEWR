import { useState, useEffect } from "react";
import { State } from "country-state-city";
import { toStateName } from "@/hooks/use-location";
import { useNavigate } from "react-router";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";

import { kybService } from "@/utils/lib/api";
import {
  setKybData,
  setKybStep,
  setBusinessId,
  setBusinessStatusFields,
} from "@/utils/lib/store/business-store/businessSlice";
import type { RootState } from "@/utils/lib/store/store";
import { useToast } from "@/utils/hooks/useToast";
import {
  getErrorMessage,
  handleServerValidationError,
} from "@/utils/lib/error-utils";

import BusinessDetailsForm from "./business-detail-form";
import KybReview from "./kyb-review";
import Button from "@/components/shared/form/button";
import { CheckIcon } from "@/components/shared/icons";
import {
  kybFullSchema,
  businessDetailSchema,
  BUSINESS_DETAIL_FIELDS,
  type KybFullType,
} from "@/utils/lib/form-validation/kyb-validation";
import type { OnboardingMetadataData } from "@/utils/lib/types/kyb.types";
import {
  formatDateToYyyyMmDd,
  parsePhoneForApi,
  scrollToTop,
} from "@/utils/utils";

const initialBusinessData: Partial<KybFullType> = {
  business_name: "",
  business_type: "",
  registration_number: "",
  trading_name: "",
  incorporation_country: "",
  incorporation_date: "",
  industry_code: "",
  business_description: "",
  website: "",
  source_of_funds: "",
  source_of_funds_description: "",
  estimated_annual_revenue: "",
  expected_monthly_payments: "",
  account_purpose: "",
  account_purpose_other: "",
  email: "",
  phone: "",
  street: "",
  state: "",
  city: "",
  zip_code: "",
  operating_same_as_registered: true,
  operating_street: "",
  operating_city: "",
  operating_state: "",
  operating_zip_code: "",
  operating_country: "",
  high_risk_activities: [],
  high_risk_activities_explanation: "",
  operates_in_prohibited_countries: null,
  conducts_money_services: null,
  money_services_description: "",
  money_services_through_platform: null,
  has_material_intermediary_ownership: null,
  ownership_attested: false,
};

// Provider KYB values sent with the business details; operating address fields are cleared when
// the business says it operates from its registered address.
const toKybPayload = (data: Partial<KybFullType>) => {
  const sameAddress = data.operating_same_as_registered !== false;
  const conductsMoneyServices = data.conducts_money_services === true;
  const activities = data.high_risk_activities ?? [];
  return {
    industry_code: data.industry_code,
    source_of_funds_description: data.source_of_funds_description,
    website: data.website?.trim() || null,
    account_purpose_other: data.account_purpose === "other" ? data.account_purpose_other : null,
    operating_street: sameAddress ? null : data.operating_street || null,
    operating_city: sameAddress ? null : data.operating_city || null,
    operating_state: sameAddress ? null : data.operating_state || null,
    operating_zip_code: sameAddress ? null : data.operating_zip_code || null,
    operating_country: sameAddress ? null : data.operating_country || null,
    high_risk_activities: activities,
    high_risk_activities_explanation: activities.includes("none_of_the_above")
      ? null
      : data.high_risk_activities_explanation,
    operates_in_prohibited_countries: data.operates_in_prohibited_countries,
    conducts_money_services: data.conducts_money_services,
    money_services_description: conductsMoneyServices ? data.money_services_description : null,
    money_services_through_platform: conductsMoneyServices ? data.money_services_through_platform : null,
    has_material_intermediary_ownership: data.has_material_intermediary_ownership,
  };
};

const REVIEW_STEP = 1;

const SubmitForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    business_id,
    kybData,
    currentStep: savedStep,
  } = useSelector((state: RootState) => state.business);
  const { showError, showSuccess } = useToast();

  const [currentStep, setCurrentStep] = useState(Math.min(savedStep || 0, REVIEW_STEP));
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [metadata, setMetadata] = useState<OnboardingMetadataData | null>(null);

  const methods = useForm<KybFullType>({
    resolver: zodResolver(kybFullSchema),
    defaultValues: { ...initialBusinessData, ...kybData } as KybFullType,
    mode: "onChange",
  });

  const {
    trigger,
    watch,
    setError,
    getValues,
  } = methods;

  const formData = watch();

  useEffect(() => {
    const recoverSessionAndMetadata = async () => {
      try {
        const [progressRes, metadataRes] = await Promise.all([
          kybService.getOnboardingProgress(),
          kybService.getOnboardingMetadata(),
        ]);

        if (metadataRes.data.status === "success" && metadataRes.data.data) {
          setMetadata(metadataRes.data.data);
        }

        if (progressRes.data.status === "success" && progressRes.data.data) {
          const progress = progressRes.data.data;
          const business = progress.business;
          if (business) {
            dispatch(setBusinessId(business.business_id));
            dispatch(
              setBusinessStatusFields({
                kyc_status: business.kyc_status,
                onboarding_step: progress.current_step,
              }),
            );

            if (progress.current_step === "approved") {
              navigate("/", { replace: true });
              return;
            }
            if (progress.current_step === "submitted" || progress.current_step === "failed") {
              navigate("/auth/kyb-review", { replace: true });
              return;
            }

            const mappedData: Partial<KybFullType> = {
              business_name: business.business_name || "",
              business_type: business.business_type || "",
              registration_number: business.registration_number || "",
              trading_name: business.trading_name || "",
              incorporation_country: business.incorporation_country || "",
              incorporation_date:
                formatDateToYyyyMmDd(business.incorporation_date) || "",
              industry_code: business.industry_code || "",
              business_description: business.business_description || "",
              website: business.website || "",
              source_of_funds: business.source_of_funds || "",
              source_of_funds_description: business.source_of_funds_description || "",
              estimated_annual_revenue: business.estimated_annual_revenue || "",
              expected_monthly_payments:
                business.expected_monthly_payments !== undefined
                  ? String(business.expected_monthly_payments)
                  : "",
              account_purpose: business.account_purpose || "",
              account_purpose_other: business.account_purpose_other || "",
              operating_same_as_registered: !business.operating_street,
              operating_street: business.operating_street || "",
              operating_city: business.operating_city || "",
              operating_state: toStateName(business.operating_country, business.operating_state),
              operating_zip_code: business.operating_zip_code || "",
              operating_country: business.operating_country || "",
              high_risk_activities: business.high_risk_activities || [],
              high_risk_activities_explanation:
                business.high_risk_activities_explanation || "",
              operates_in_prohibited_countries:
                business.operates_in_prohibited_countries ?? null,
              conducts_money_services: business.conducts_money_services ?? null,
              money_services_description: business.money_services_description || "",
              money_services_through_platform:
                business.money_services_through_platform ?? null,
              has_material_intermediary_ownership:
                business.has_material_intermediary_ownership ?? null,
              ownership_attested: Boolean(business.ownership_attested_at),
              email: business.email || "",
              phone: business.phone || "",
              phone_country_code: business.phone_country_code || "",
              street: business.street || "",
              state: toStateName(business.incorporation_country, business.state),
              city: business.city || "",
              zip_code: business.zip_code || "",
              tin_label: business.tin_label || "",
              tin_value: business.tin_value || "",
            };

            methods.reset(mappedData);
            dispatch(setKybData(mappedData));

            // A saved business goes straight to review, where submitting resumes Didit's flow.
            setCurrentStep(REVIEW_STEP);
            dispatch(setKybStep(REVIEW_STEP));
          }
        }
      } catch (err) {
        console.log("No existing business session found on mount", err);
      } finally {
        setLoading(false);
      }
    };
    recoverSessionAndMetadata();
  }, [dispatch, navigate, methods]);

  const handleEdit = (step: number) => {
    setCurrentStep(step);
  };

  const steps = [
    {
      title: "Business Details",
      desc: "Provide your core business information",
      component: <BusinessDetailsForm metadata={metadata} />,
    },
    {
      title: "Review and Submit",
      desc: "Review your details, then verify your business, documents and owners with our verification partner",
      component: <KybReview formData={formData} onEdit={handleEdit} />,
    },
  ];

  const totalSteps = steps.length;
  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;

  useEffect(() => {
    scrollToTop();
  }, [currentStep]);

  const saveBusinessDetails = async (): Promise<boolean> => {
    let isStepValid = await trigger(BUSINESS_DETAIL_FIELDS);
    // The full-form schema skips its cross-field checks until submission, so run the step-1
    // schema on its own to surface them now.
    const detailCheck = businessDetailSchema.safeParse(getValues());
    if (!detailCheck.success) {
      detailCheck.error.issues.forEach((issue) => {
        setError(issue.path.join(".") as keyof KybFullType, { type: "manual", message: issue.message });
      });
      isStepValid = false;
    }
    if (!isStepValid) {
      showError("Please fill in all required fields correctly.");
      return false;
    }

    const businessPayload = {
      business_name: formData.business_name,
      business_type: formData.business_type,
      registration_number: formData.registration_number,
      trading_name: formData.trading_name || null,
      incorporation_country: formData.incorporation_country,
      incorporation_date: formatDateToYyyyMmDd(formData.incorporation_date) as string,
      business_description: formData.business_description,
      source_of_funds: formData.source_of_funds,
      estimated_annual_revenue: formData.estimated_annual_revenue,
      expected_monthly_payments: Number(formData.expected_monthly_payments),
      account_purpose: formData.account_purpose,
      email: formData.email,
      ...parsePhoneForApi(formData.phone),
      street: formData.street,
      state: State.getStateByCodeAndCountry(formData.state, formData.incorporation_country)?.name || formData.state,
      city: formData.city,
      zip_code: formData.zip_code,
      tin_label: formData.tin_label,
      tin_value: formData.tin_value,
      ...toKybPayload(formData),
    };

    try {
      if (!business_id) {
        const res = await kybService.submitBusinessDetails(businessPayload);
        const business = res.data.data.business;
        dispatch(setBusinessId(business.business_id));
        dispatch(
          setBusinessStatusFields({
            kyc_status: business.kyc_status,
            onboarding_step: "verify",
          }),
        );
        showSuccess(res.data.message);
      } else {
        const res = await kybService.updateBusinessDetails(business_id, businessPayload);
        showSuccess(res?.data?.message || "Business details updated successfully.");
      }
      dispatch(setKybData(formData));
      return true;
    } catch (error) {
      if (!handleServerValidationError(error, setError, showError)) {
        showError(getErrorMessage(error));
      }
      return false;
    }
  };

  const handleNext = async () => {
    setIsSubmitting(true);
    try {
      if (isLastStep) {
        await onSubmit(formData as KybFullType);
        return;
      }
      if (await saveBusinessDetails()) {
        setCurrentStep(REVIEW_STEP);
        dispatch(setKybStep(REVIEW_STEP));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (data: KybFullType) => {
    if (!data.ownership_attested) {
      setError("ownership_attested", {
        type: "manual",
        message: "Confirm the ownership information before submitting",
      });
      showError("Confirm the ownership information before submitting.");
      return;
    }
    if (!business_id) {
      showError("Save your business details before submitting.");
      setCurrentStep(0);
      return;
    }
    try {
      const res = await kybService.submitKybReview(business_id, { ownership_attested: true });
      // Didit's hosted flow collects documents, owners and their identity checks, then
      // returns the business to /auth/kyb-review.
      window.location.assign(res.data.data.session_url);
    } catch (error) {
      if (!handleServerValidationError(error, setError, showError)) {
        showError(getErrorMessage(error));
      }
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => {
      const nextStep = prev - 1;
      dispatch(setKybStep(nextStep));
      return nextStep;
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center font-semibold text-[#514A68]">
        <svg
          className="animate-spin h-10 w-10 text-[#3c329d]"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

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

            <Button
              className="w-full"
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}>
              {isSubmitting
                ? "Submitting..."
                : isLastStep
                  ? "Continue to verification"
                  : "Continue"}
            </Button>
          </div>
        </div>
      </div>
    </FormProvider>
  );
};

export default SubmitForm;
