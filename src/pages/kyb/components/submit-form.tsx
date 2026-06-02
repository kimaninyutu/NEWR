/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-useless-assignment */
import { useState, useEffect } from "react";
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
  type KybFullType,
} from "@/utils/lib/form-validation/kyb-validation";
import type {
  OnboardingOwner,
  OnboardingDocument,
  OnboardingMetadataData,
} from "@/utils/lib/types/kyb.types";

// Helper to ensure date strings are strictly YYYY-MM-DD for the backend
const formatDateToYyyyMmDd = (dateStr?: string | null): string | null => {
  if (!dateStr) return null;
  if (dateStr.includes("T")) return dateStr.split("T")[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  
  let parts = [dateStr];
  if (dateStr.includes("-")) parts = dateStr.split("-");
  else if (dateStr.includes("/")) parts = dateStr.split("/");

  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
    }
    if (parts[2].length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }

  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split("T")[0];
  }
  return dateStr;
};

const sanitizePhoneNumber = (phone: string) => {
  if (!phone) return "";
  let sanitized = phone.replace(/[\s\-()]/g, "");
  if (sanitized.startsWith("+2340")) {
    sanitized = "+234" + sanitized.slice(5);
  }
  return sanitized;
};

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

const SubmitForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { business_id, kybData, currentStep: savedStep } = useSelector(
    (state: RootState) => state.business
  );
  const { showError, showSuccess } = useToast();

  const [currentStep, setCurrentStep] = useState(savedStep || 0);
  const [loading, setLoading] = useState(true);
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
              incorporation_date: business.incorporation_date || "",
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
              street: business.street || "",
              state: business.state || "",
              city: business.city || "",
              zip_code: business.zip_code || "",
              owners: (progress.owners || []).map((o: OnboardingOwner) => ({
                owner_id: o.owner_id,
                first_name: o.first_name || "",
                last_name: o.last_name || "",
                ownership_percentage: String(o.ownership_percentage ?? ""),
                email: o.email || "",
                phone: o.phone || "",
                dob: o.dob || "",
                nationality: o.nationality || "",
                id_document_type: o.id_document_type || "",
                id_document_number: o.id_document_number || "",
                id_expiry_date: o.id_expiry_date || "",
                street: o.street || "",
                city: o.city || "",
                state: o.state || "",
                zip_code: o.zip_code || "",
                country: o.country || "",
                id_document_front_file_id: o.id_document_front_file_id || null,
                id_document_back_file_id: o.id_document_back_file_id || null,
                proof_of_address_file_id: o.proof_of_address_file_id || null,
                idDocument: null,
                idDocumentBack: null,
                proofOfAddress: null,
              })),
              documents: (progress.documents || []).map((d: OnboardingDocument) => ({
                document_id: d.document_id,
                documentType: d.type || "",
                documentName: d.name || "",
                file: null,
              })),
            };

            methods.reset(mappedData);
            dispatch(setKybData(mappedData));

            let targetStepIndex = 0;
            if (progress.current_step === "owners" || progress.current_step === "owner_files") {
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

  const handleNext = async () => {
    let isStepValid = false;
    if (currentStep === 0) {
      isStepValid = await trigger([
        "business_name",
        "business_type",
        "registration_number",
        "trading_name",
        "incorporation_country",
        "incorporation_date",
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
      ]);
      if (isStepValid) {
        try {
          if (!business_id) {
            const businessPayload = {
              business_name: formData.business_name,
              business_type: formData.business_type,
              registration_number: formData.registration_number,
              trading_name: formData.trading_name || null,
              incorporation_country: formData.incorporation_country,
              incorporation_date: formatDateToYyyyMmDd(formData.incorporation_date) as string,
              industry_type: formData.industry_type,
              business_description: formData.business_description,
              source_of_funds: formData.source_of_funds,
              estimated_annual_revenue: formData.estimated_annual_revenue,
              expected_monthly_payments: Number(formData.expected_monthly_payments),
              account_purpose: formData.account_purpose,
              email: formData.email,
              phone: sanitizePhoneNumber(formData.phone),
              street: formData.street,
              state: formData.state,
              city: formData.city,
              zip_code: formData.zip_code,
            };

            const res = await kybService.submitBusinessDetails(businessPayload);
            const business = res.data.data.business;

            dispatch(setBusinessId(business.business_id));
            dispatch(
              setBusinessStatusFields({
                kyc_status: business.kyc_status,
                blaaiz_kyc_status: business.blaaiz_kyc_status,
              }),
            );
            showSuccess(res.data.message);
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
                  showSuccess("Business session recovered successfully!");
                }
              } catch (recoveryError) {
                console.error("Failed to recover business session on 409", recoveryError);
              }
            } else {
              isStepValid = false;
            }

            if (isStepValid) {
              showError(
                "A business is already registered for this account. Please continue to the next step."
              );
              dispatch(setKybData(formData));
            } else {
               showError("A business is registered but failed to recover its ID.");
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
         const errorPaths = Object.keys(errors);
         showError(`Please fill in all required fields correctly. Check: ${errorPaths.join(', ')}`);
      }
    } else if (currentStep === 1) {
      isStepValid = await trigger("owners");
      if (isStepValid) {
        if (!business_id) {
          showError("No business details session found. Please go back to Step 1 to register your business first.");
          isStepValid = false;
        } else {
          try {
            for (const owner of owners) {
              let owner_id = owner.owner_id;

              const ownerPayload = {
                first_name: owner.first_name,
                last_name: owner.last_name,
                ownership_percentage: parseFloat(owner.ownership_percentage),
                email: owner.email,
                phone: owner.phone ? sanitizePhoneNumber(owner.phone) : null,
                dob: formatDateToYyyyMmDd(owner.dob) as string,
                nationality: owner.nationality,
                id_document_type: owner.id_document_type,
                id_document_number: owner.id_document_number || null,
                id_expiry_date: formatDateToYyyyMmDd(owner.id_expiry_date) || null,
                street: owner.street || null,
                city: owner.city || null,
                state: owner.state || null,
                zip_code: owner.zip_code || null,
                country: owner.country || null,
                is_beneficial_owner: owner.is_beneficial_owner ?? true,
                is_signer: owner.is_signer ?? true,
                has_control: owner.has_control ?? true,
              };

              if (!owner_id) {
                // Step 2: Submit owner info → get owner_id
                const ownerRes = await kybService.submitBusinessOwners(business_id, ownerPayload);
                owner_id = ownerRes.data.data.owner_id;
                owner.owner_id = owner_id;
              } else {
                // Step 2b: Update existing owner info
                await kybService.updateBusinessOwner(business_id, owner_id, ownerPayload);
              }

              // Step 3: Upload files if provided
              const fileUploads: Record<string, string> = {};

              if (owner.idDocument instanceof File) {
                // 3a: Get presigned URL for ID document
                const idUrlRes = await kybService.getOwnerFileUrl(
                  business_id,
                  owner_id,
                  { file_category: "id_document_front" },
                );
                const { url: idUrl, file_id: idFileId, headers: idHeaders } =
                  idUrlRes.data.data;

                await fetch(idUrl, {
                  method: "PUT",
                  headers: idHeaders,
                  body: owner.idDocument,
                });

                fileUploads["id_document_front"] = idFileId;
                owner.id_document_front_file_id = idFileId;
              }

              if (
                owner.id_document_type === "drivers_license" &&
                owner.idDocumentBack instanceof File
              ) {
                // 3a: Get presigned URL for ID document (back)
                const idBackUrlRes = await kybService.getOwnerFileUrl(
                  business_id,
                  owner_id,
                  { file_category: "id_document_back" },
                );
                const { url: idBackUrl, file_id: idBackFileId, headers: idBackHeaders } =
                  idBackUrlRes.data.data;

                await fetch(idBackUrl, {
                  method: "PUT",
                  headers: idBackHeaders,
                  body: owner.idDocumentBack,
                });

                fileUploads["id_document_back"] = idBackFileId;
                owner.id_document_back_file_id = idBackFileId;
              }

              if (owner.proofOfAddress instanceof File) {
                // 3a: Get presigned URL for proof of address
                const poaUrlRes = await kybService.getOwnerFileUrl(
                  business_id,
                  owner_id,
                  { file_category: "proof_of_address" },
                );
                const { url: poaUrl, file_id: poaFileId, headers: poaHeaders } =
                  poaUrlRes.data.data;

                await fetch(poaUrl, {
                  method: "PUT",
                  headers: poaHeaders,
                  body: owner.proofOfAddress,
                });

                fileUploads["proof_of_address"] = poaFileId;
                owner.proof_of_address_file_id = poaFileId;
              }

              // 3b: Register uploaded file IDs with backend
              if (Object.keys(fileUploads).length > 0) {
                await kybService.registerOwnerFiles(business_id, owner_id, fileUploads);
              }
            }

            dispatch(setKybData({ owners }));
            showSuccess("Owners details and documents submitted successfully.");
          } catch (error) {
            console.error("Failed to submit business owners", error);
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
         const errorPaths = Object.keys(errors);
         showError(`Please fill in all required fields correctly. Check: ${errorPaths.join(', ')}`);
      }
    } else if (currentStep === 2) {
      isStepValid = await trigger("documents");
      if (isStepValid) {
        if (!business_id) {
          showError("No business details session found. Please go back to Step 1 to register your business first.");
          isStepValid = false;
        } else {
          try {
            for (const doc of documents) {
              if (!(doc.file instanceof File)) continue;

              // Step 4a: Get presigned URL with descriptive category label (e.g. certificate_of_incorporation)
              const fileCategory = doc.documentType ? doc.documentType.toLowerCase() : "certificate_of_incorporation";
              const urlRes = await kybService.getDocumentFileUrl(business_id, {
                file_category: fileCategory,
              });
              const { url, file_id, headers } = urlRes.data.data;

              // Upload file directly to S3
              await fetch(url, {
                method: "PUT",
                headers,
                body: doc.file,
              });

              // Step 4b: Register the document with the backend using correct formation type
              await kybService.registerDocument(business_id, {
                type: doc.documentType,
                name: doc.documentName,
                file_id,
              });
            }

            dispatch(setKybData({ documents }));
            showSuccess("Documents uploaded successfully.");
          } catch (error) {
            console.error("Failed to submit business documents", error);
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
         const errorPaths = Object.keys(errors);
         showError(`Please fill in all required fields correctly. Check: ${errorPaths.join(', ')}`);
      }
    } else {
      isStepValid = true;
    }

    if (isStepValid) {
      if (isLastStep) {
        onSubmit(formData as KybFullType);
      } else {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        dispatch(setKybStep(nextStep));
      }
    }
  };

  const onSubmit = async (data: KybFullType) => {
    try {
      if (business_id) {
        await kybService.submitKybReview(business_id);
      }
      console.log("Final KYB Data:", data);
      navigate("/auth/kyb-review");
    } catch (error) {
      console.error("Failed to submit final review", error);
      const isValidationError = handleServerValidationError(
        error,
        setError,
        showError,
      );
      if (!isValidationError) {
        showError(getErrorMessage(error));
      }
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center font-semibold text-[#514A68]">
        <svg
          className="animate-spin h-10 w-10 text-[#3c329d]"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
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
                  }`}
                >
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
                onClick={handleBack}
              >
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
