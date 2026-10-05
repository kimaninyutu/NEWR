/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-useless-assignment */
import { useState, useEffect } from "react";
import { State } from "country-state-city";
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
import BusinessDocuments from "./business-document";
import BusinessOwnersForm from "./business-owners-form";
import KybReview from "./kyb-review";
import Button from "@/components/shared/form/button";
import { CheckIcon } from "@/components/shared/icons";
import {
  kybFullSchema,
  BACK_ID_REQUIRED_DOCUMENT_TYPES,
  type KybFullType,
} from "@/utils/lib/form-validation/kyb-validation";
import type {
  OnboardingOwner,
  OnboardingDocument,
  OnboardingMetadataData,
} from "@/utils/lib/types/kyb.types";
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
  industry_type: "",
  business_description: "",
  source_of_funds: "",
  estimated_annual_revenue: "",
  expected_monthly_payments: "",
  account_purpose: "",
  email: "",
  phone: "",
  street: "",
  state: "",
  city: "",
  zip_code: "",
  owners: [],
  documents: [],
};

const REVIEW_STEP = 3;

const SubmitForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    business_id,
    kybData,
    currentStep: savedStep,
  } = useSelector((state: RootState) => state.business);
  const { showError, showSuccess } = useToast();

  const [currentStep, setCurrentStep] = useState(savedStep || 0);
  // Once the user has reached Review, editing any earlier stage returns them
  // straight to Review instead of walking through the remaining stages again.
  const [hasReachedReview, setHasReachedReview] = useState(
    savedStep === REVIEW_STEP,
  );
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
    setValue,
    setError,
    formState: { errors },
  } = methods;

  const formData = watch();
  const owners = watch("owners") || [];
  const documents = watch("documents") || [];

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
                blaaiz_kyc_status: business.blaaiz_kyc_status,
              }),
            );

            const mappedData: Partial<KybFullType> = {
              business_name: business.business_name || "",
              business_type: business.business_type || "",
              registration_number: business.registration_number || "",
              trading_name: business.trading_name || "",
              incorporation_country: business.incorporation_country || "",
              incorporation_date:
                formatDateToYyyyMmDd(business.incorporation_date) || "",
              industry_type: business.industry_type || "",
              business_description: business.business_description || "",
              source_of_funds: business.source_of_funds || "",
              estimated_annual_revenue: business.estimated_annual_revenue || "",
              expected_monthly_payments:
                business.expected_monthly_payments !== undefined
                  ? String(business.expected_monthly_payments)
                  : "",
              account_purpose: business.account_purpose || "",
              email: business.email || "",
              phone: business.phone || "",
              phone_country_code: business.phone_country_code || "",
              street: business.street || "",
              state: State.getStatesOfCountry(business.incorporation_country || "").find(
                (state) => state.isoCode === business.state || state.name === business.state,
              )?.isoCode || business.state || "",
              city: business.city || "",
              zip_code: business.zip_code || "",
              tin_label: business.tin_label || "",
              tin_value: business.tin_value || "",
              owners: (progress.owners || []).map((o: OnboardingOwner) => ({
                owner_id: o.owner_id,
                first_name: o.first_name || "",
                last_name: o.last_name || "",
                ownership_percentage: String(o.ownership_percentage ?? ""),
                email: o.email || "",
                phone: o.phone || "",
                phone_country_code: o.phone_country_code || "",
                dob: formatDateToYyyyMmDd(o.dob) || "",
                nationality: o.nationality || "",
                id_document_type: o.id_document_type || "",
                id_document_number: o.id_document_number || "",
                id_expiry_date: formatDateToYyyyMmDd(o.id_expiry_date) || "",
                street: o.street || "",
                city: o.city || "",
                state: State.getStatesOfCountry(o.country || "").find(
                  (state) => state.isoCode === o.state || state.name === o.state,
                )?.isoCode || o.state || "",
                zip_code: o.zip_code || "",
                country: o.country || "",
                id_document_front_file_id: o.id_document_front_file_id || null,
                id_document_back_file_id: o.id_document_back_file_id || null,
                id_document_front_url: o.documents?.id_document_front_url || null,
                id_document_back_url: o.documents?.id_document_back_url || null,
                idDocument: null,
                idDocumentBack: null,
                documents: {
                  id_document_front_url:
                    o.documents?.id_document_front_url || null,
                  id_document_back_url:
                    o.documents?.id_document_back_url || null,
                  proof_of_address_url:
                    o.documents?.proof_of_address_url || null,
                },
              })),
              documents: (progress.documents || []).map(
                (d: OnboardingDocument) => ({
                  document_id: d.document_id,
                  documentType: d.type || "",
                  documentName: d.name || "",
                  file: null,
                }),
              ),
            };

            methods.reset(mappedData);
            dispatch(setKybData(mappedData));

            let targetStepIndex = 0;
            if (
              progress.current_step === "owners" ||
              progress.current_step === "owner_files"
            ) {
              targetStepIndex = 1;
            } else if (progress.current_step === "documents") {
              targetStepIndex = 2;
            } else if (progress.current_step === "submit") {
              targetStepIndex = 3;
            } else if (progress.current_step === "submitted") {
              navigate("/auth/kyb-review", { replace: true });
              return;
            }

            setCurrentStep(targetStepIndex);
            dispatch(setKybStep(targetStepIndex));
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
      title: "Business Owners Details",
      desc: "Add individuals who own or control the business",
      component: (
        <BusinessOwnersForm
          owners={owners}
          setOwners={(newOwners) =>
            setValue("owners", newOwners, { shouldValidate: true })
          }
          errors={errors}
          metadata={metadata}
          businessId={business_id ?? undefined}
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
          metadata={metadata}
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

  useEffect(() => {
    scrollToTop();
    if (currentStep === REVIEW_STEP) setHasReachedReview(true);
  }, [currentStep]);

  const handleNext = async () => {
    setIsSubmitting(true);
    try {
      let isStepValid = false;
      if (currentStep === 0) {
        isStepValid = await trigger([
          "business_name",
          "business_type",
          "registration_number",
          "trading_name",
          "industry_type",
          "business_description",
          "source_of_funds",
          "estimated_annual_revenue",
          "expected_monthly_payments",
          "account_purpose",
          "email",
          "phone",
          "street",
          "state",
          "city",
          "zip_code",
          "tin_value",
        ]);
        if (isStepValid) {
          try {
            const businessPayload = {
              business_name: formData.business_name,
              business_type: formData.business_type,
              registration_number: formData.registration_number,
              trading_name: formData.trading_name || null,
              incorporation_country: formData.incorporation_country,
              incorporation_date: formatDateToYyyyMmDd(
                formData.incorporation_date,
              ) as string,
              industry_type: formData.industry_type,
              business_description: formData.business_description,
              source_of_funds: formData.source_of_funds,
              estimated_annual_revenue: formData.estimated_annual_revenue,
              expected_monthly_payments: Number(
                formData.expected_monthly_payments,
              ),
              account_purpose: formData.account_purpose,
              email: formData.email,
              ...parsePhoneForApi(formData.phone),
              street: formData.street,
              state: State.getStateByCodeAndCountry(formData.state, formData.incorporation_country)?.name || formData.state,
              city: formData.city,
              zip_code: formData.zip_code,
              tin_label: formData.tin_label,
              tin_value: formData.tin_value,
            };

            if (!business_id) {
              const res =
                await kybService.submitBusinessDetails(businessPayload);
              const business = res.data.data.business;

              dispatch(setBusinessId(business.business_id));
              dispatch(
                setBusinessStatusFields({
                  kyc_status: business.kyc_status,
                  blaaiz_kyc_status: business.blaaiz_kyc_status,
                }),
              );
              showSuccess(res.data.message);
            } else {
              // Update existing business details (new PATCH endpoint)
              const res = await kybService.updateBusinessDetails(
                business_id,
                businessPayload,
              );
              showSuccess(
                res?.data?.message || "Business details updated successfully.",
              );
            }
            dispatch(setKybData(formData));
          } catch (error: any) {
            console.error("Failed to submit business details", error);
            const status = error?.response?.status;
            if (status === 409) {
              const existingId =
                error?.response?.data?.data?.business_id ||
                error?.response?.data?.data?.business?.business_id ||
                error?.response?.data?.business_id;

              if (existingId) {
                dispatch(setBusinessId(existingId));
                try {
                  const recoverRes = await kybService.getKybStatus(existingId);
                  const business = recoverRes.data?.data?.business;
                  if (business) {
                    dispatch(
                      setBusinessStatusFields({
                        kyc_status: business.kyc_status,
                        blaaiz_kyc_status: business.blaaiz_kyc_status,
                      }),
                    );
                    showSuccess(
                      recoverRes?.data?.message ||
                        "Business session recovered successfully!",
                    );
                  }
                } catch (recoveryError) {
                  console.error(
                    "Failed to recover business session on 409",
                    recoveryError,
                  );
                }
              } else {
                isStepValid = false;
              }

              if (isStepValid) {
                showError(
                  error?.response?.data?.message ||
                    "A business is already registered for this account. Please continue to the next step.",
                );
                dispatch(setKybData(formData));
              } else {
                showError(
                  error?.response?.data?.message ||
                    "A business is registered but failed to recover its ID.",
                );
              }
            } else {
              const isValidationError = handleServerValidationError(
                error,
                setError,
                showError,
              );
              if (!isValidationError) {
                showError(getErrorMessage(error));
              }
              isStepValid = false;
            }
          }
        } else {
          showError(`Please fill in all required fields correctly. `);
        }
      } else if (currentStep === 1) {
        isStepValid = await trigger("owners");
        if (isStepValid) {
          if (!business_id) {
            showError(
              "No business details session found. Please go back to Step 1 to register your business first.",
            );
            isStepValid = false;
          } else {
            try {
              const updatedOwners = [];
              let lastMessage =
                "Owners details and documents submitted successfully.";
              for (const owner of owners) {
                const updatedOwner = { ...owner };
                let owner_id = updatedOwner.owner_id;

                const ownerPhoneFields = updatedOwner.phone
                  ? parsePhoneForApi(updatedOwner.phone)
                  : { phone: null };

                const ownerPayload = {
                  first_name: updatedOwner.first_name,
                  last_name: updatedOwner.last_name,
                  ownership_percentage: parseFloat(
                    updatedOwner.ownership_percentage,
                  ),
                  email: updatedOwner.email,
                  ...ownerPhoneFields,
                  dob: formatDateToYyyyMmDd(updatedOwner.dob) as string,
                  nationality: updatedOwner.nationality,
                  id_document_type: updatedOwner.id_document_type,
                  id_document_number: updatedOwner.id_document_number || null,
                  id_expiry_date:
                    formatDateToYyyyMmDd(updatedOwner.id_expiry_date) || null,
                  street: updatedOwner.street || null,
                  city: updatedOwner.city || null,
                  state: State.getStateByCodeAndCountry(updatedOwner.state || "", updatedOwner.country || "")?.name || updatedOwner.state || null,
                  zip_code: updatedOwner.zip_code || null,
                  country: updatedOwner.country || null,
                  is_beneficial_owner: updatedOwner.is_beneficial_owner ?? true,
                  is_signer: updatedOwner.is_signer ?? true,
                  has_control: updatedOwner.has_control ?? true,
                };

                if (!owner_id) {
                  // Step 2: Submit owner info → get owner_id
                  const ownerRes = await kybService.submitBusinessOwners(
                    business_id,
                    ownerPayload,
                  );
                  owner_id = ownerRes.data.data.owner_id;
                  updatedOwner.owner_id = owner_id;
                  if (ownerRes?.data?.message)
                    lastMessage = ownerRes.data.message;
                } else {
                  // Step 2b: Update existing owner info
                  const ownerRes = await kybService.updateBusinessOwner(
                    business_id,
                    owner_id,
                    ownerPayload,
                  );
                  if (ownerRes?.data?.message)
                    lastMessage = ownerRes.data.message;
                }

                // Step 3: Upload files if provided
                const fileUploads: Record<string, string> = {};

                if (updatedOwner.idDocument instanceof File) {
                  // 3a: Get presigned URL for ID document
                  const idUrlRes = await kybService.getOwnerFileUrl(
                    business_id,
                    owner_id,
                    { file_category: "id_document_front" },
                  );
                  const {
                    url: idUrl,
                    file_key: idFileKey,
                    file_id: idFileId,
                    headers: idHeaders,
                  } = idUrlRes.data.data;
                  const finalIdFileKey = idFileKey ?? idFileId;
                  if (!finalIdFileKey) {
                    throw new Error(
                      "Presigned URL response missing file_key/file_id for id_document_front",
                    );
                  }

                  const uploadRes = await fetch(idUrl, {
                    method: "PUT",
                    headers: idHeaders as Record<string, string> | undefined,
                    body: updatedOwner.idDocument,
                  });
                  if (!uploadRes.ok)
                    throw new Error("Failed to upload ID document (front)");

                  fileUploads["id_document_front"] = finalIdFileKey;
                  updatedOwner.id_document_front_file_id = finalIdFileKey;
                }

                if (
                  BACK_ID_REQUIRED_DOCUMENT_TYPES.includes(
                    updatedOwner.id_document_type,
                  ) &&
                  updatedOwner.idDocumentBack instanceof File
                ) {
                  // 3a: Get presigned URL for ID document (back)
                  const idBackUrlRes = await kybService.getOwnerFileUrl(
                    business_id,
                    owner_id,
                    { file_category: "id_document_back" },
                  );
                  const {
                    url: idBackUrl,
                    file_key: idBackFileKey,
                    file_id: idBackFileId,
                    headers: idBackHeaders,
                  } = idBackUrlRes.data.data;
                  const finalIdBackFileKey = idBackFileKey ?? idBackFileId;
                  if (!finalIdBackFileKey) {
                    throw new Error(
                      "Presigned URL response missing file_key/file_id for id_document_back",
                    );
                  }

                  const uploadBackRes = await fetch(idBackUrl, {
                    method: "PUT",
                    headers: idBackHeaders as
                      | Record<string, string>
                      | undefined,
                    body: updatedOwner.idDocumentBack,
                  });
                  if (!uploadBackRes.ok)
                    throw new Error("Failed to upload ID document (back)");

                  fileUploads["id_document_back"] = finalIdBackFileKey;
                  updatedOwner.id_document_back_file_id = finalIdBackFileKey;
                }

                // 3b: Register uploaded file IDs with backend
                if (Object.keys(fileUploads).length > 0) {
                  const regRes = await kybService.registerOwnerFiles(
                    business_id,
                    owner_id,
                    fileUploads,
                  );
                  if (regRes?.data?.message) lastMessage = regRes.data.message;
                }

                updatedOwners.push(updatedOwner);
              }

              setValue("owners", updatedOwners, { shouldValidate: true });
              dispatch(setKybData({ owners: updatedOwners }));
              showSuccess(lastMessage);
            } catch (error) {
              // console.error("Failed to submit business owners", error);
              const isValidationError = handleServerValidationError(
                error,
                setError,
                showError,
              );
              if (!isValidationError) {
                showError(getErrorMessage(error));
              }
              isStepValid = false;
            }
          }
        } else {
          showError(`Please fill in all required fields correctly. `);
        }
      } else if (currentStep === 2) {
        isStepValid = await trigger("documents");
        if (isStepValid) {
          if (!business_id) {
            showError(
              "No business details session found. Please go back to Step 1 to register your business first.",
            );
            isStepValid = false;
          } else {
            try {
              let lastMessage = "Documents uploaded successfully.";
              for (const doc of documents) {
                if (!(doc.file instanceof File)) continue;

                // Step 4a: Get presigned URL with descriptive category label (e.g. certificate_of_incorporation)
                const fileCategory = doc.documentType
                  ? doc.documentType.toLowerCase()
                  : "certificate_of_incorporation";
                const urlRes = await kybService.getDocumentFileUrl(
                  business_id,
                  {
                    file_category: fileCategory,
                  },
                );
                const { url, file_key, file_id, headers } = urlRes.data.data;
                const finalFileKey = file_key ?? file_id;
                if (!finalFileKey) {
                  throw new Error(
                    "Presigned URL response missing file_key/file_id for KYB document",
                  );
                }

                // Upload file directly to S3 using the presigned URL and any required headers
                const uploadRes = await fetch(url, {
                  method: "PUT",
                  headers: headers as Record<string, string> | undefined,
                  body: doc.file,
                });
                if (!uploadRes.ok)
                  throw new Error("Failed to upload KYB document");

                // Step 4b: Register the document with the backend — backend expects `file_id` even though presigned URL response returns `file_key`
                const regRes = await kybService.registerDocument(business_id, {
                  type: doc.documentType,
                  name: doc.documentName,
                  file_id: finalFileKey,
                });
                if (regRes?.data?.message) lastMessage = regRes.data.message;
              }

              dispatch(setKybData({ documents }));
              showSuccess(lastMessage);
            } catch (error) {
              // console.error("Failed to submit business documents", error);
              const isValidationError = handleServerValidationError(
                error,
                setError,
                showError,
              );
              if (!isValidationError) {
                showError(getErrorMessage(error));
              }
              isStepValid = false;
            }
          }
        } else {
          showError(`Please fill in all required fields correctly. `);
        }
      } else {
        isStepValid = true;
      }

      if (isStepValid) {
        if (isLastStep) {
          onSubmit(formData as KybFullType);
        } else {
          const nextStep = hasReachedReview ? REVIEW_STEP : currentStep + 1;
          setCurrentStep(nextStep);
          dispatch(setKybStep(nextStep));
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (data: KybFullType) => {
    setIsSubmitting(true);
    try {
      if (business_id) {
        const res = await kybService.submitKybReview(business_id);
        showSuccess(res?.data?.message || "KYB submitted successfully.");
      }
      console.log("Final KYB Data:", data);
      navigate("/auth/kyb-review");
    } catch (error) {
      // console.error("Failed to submit final review", error);
      const isValidationError = handleServerValidationError(
        error,
        setError,
        showError,
      );
      if (!isValidationError) {
        showError(getErrorMessage(error));
      }
    } finally {
      setIsSubmitting(false);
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
                  ? "Submit"
                  : hasReachedReview
                    ? "Save & Review"
                    : "Continue"}
            </Button>
          </div>
        </div>
      </div>
    </FormProvider>
  );
};

export default SubmitForm;
