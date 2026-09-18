import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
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
  CreateEmployeeHireRequest,
  HireDraftInput,
  OnboardingDocumentInput,
} from "@/utils/lib/types/hiring.types";

import {
  employeeCompanyFullSchema,
  type EmployeeCompanyFullType,
  EMPLOYEE_STEP_FIELDS,
} from "@/utils/lib/form-validation/employee-company-validation";

import EmployeeDetailsStep from "./components/employee-details-step";
import EmploymentDetailsStep from "./components/employment-details-step";
import CompensationStep from "./components/compensation-step";
import DocumentsStep from "./components/documents-step";
import ReviewStep from "./components/review-step";
import Button from "@/components/shared/form/button";

const STEPS = [
  "Employee Details",
  "Employment Details",
  "Compensation",
  "Documentation",
  "Review",
];

const STEP_HEADINGS = [
  {
    title: "Employee Details",
    sub: "Add basic information to create their profile",
  },
  {
    title: "Employment Details",
    sub: "Enter the job-related information for this employee.",
  },
  {
    title: "Compensation",
    sub: "Manage employee salaries, allowances, bonuses, deductions.",
  },
  {
    title: "Documentation",
    sub: "Upload a document or add a link for the employee to download and sign.",
  },
  {
    title: "Contract Review",
    sub: "Review employment contracts, terms, and agreements to ensure accuracy",
  },
];

const initialValues: EmployeeCompanyFullType = {
  full_name: "",
  email: "",
  phone: "",
  country: "",
  state: "",
  city: "",

  job_title: "",
  department: "",
  manager: "",
  job_description: "",
  employment_type: "full_time",
  start_date: "",
  work_type: "physical",
  employee_id: "",
  working_hours_per_week: "",
  working_days: [],
  daily_start_time: "",
  daily_end_time: "",

  annual_salary: "",
  salary_currency: "CAD",
  pay_frequency: "monthly",
  sign_up_bonus_enabled: false,
  sign_up_bonus_amount: "",
  fixed_allowances: [],
  additional_allowances: [],
  time_off_policy: "specific",
  sick_leave: "",
  annual_leave: "",
  termination_notice: "",
  probation_period: "",

  documents: [],
};

const toNumber = (value?: string) => {
  if (!value) return undefined;
  const num = Number(value);
  return isNaN(num) ? undefined : num;
};

// Monetary fields are comma-tolerant in the UI/validation but the API
// expects a plain decimal string, so thousands separators must be stripped.
const stripCommas = (value: string) => value.replace(/,/g, "");

// Uploads any file-backed documents (each to its own presigned URL) and
// maps the rest straight through — mirrors the contractor page's inline
// upload-then-collect pattern in ./contractor-page.tsx's onSubmit.
const buildOnboardingDocuments = async (
  data: EmployeeCompanyFullType,
  businessId: string,
): Promise<OnboardingDocumentInput[]> => {
  const documents: OnboardingDocumentInput[] = [];
  for (const doc of data.documents ?? []) {
    if (doc.type === "file" && doc.file instanceof File) {
      documents.push(
        await hiringService.uploadOnboardingDocument(
          doc.file,
          doc.name,
          businessId,
        ),
      );
    } else if (doc.type === "link" && doc.link) {
      documents.push({
        title: doc.name,
        source_type: "link",
        url: doc.link,
      });
    }
  }
  return documents;
};

const buildPayload = (
  data: EmployeeCompanyFullType,
  employmentEntity: "business" | "rolla",
  onboardingDocuments: OnboardingDocumentInput[],
): CreateEmployeeHireRequest => {
  const stateName = data.state
    ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
      data.state)
    : undefined;

  const allowances = [
    ...(data.fixed_allowances ?? []).map((a) => ({
      type: "fixed",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
    ...(data.additional_allowances ?? []).map((a) => ({
      type: "additional",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
  ].filter((a) => a.name && a.amount);

  return {
    worker_type: "employee",
    employment_entity: employmentEntity,
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    country: data.country,
    state_province: stateName,
    city: data.city || undefined,
    job_title: data.job_title,
    department: data.department || undefined,
    manager_name: data.manager || undefined,
    employee_id: data.employee_id || undefined,
    job_description: data.job_description || undefined,
    employment_type: data.employment_type,
    work_type: data.work_type,
    start_date: data.start_date,
    working_hours_per_week: toNumber(data.working_hours_per_week),
    working_days: data.working_days,
    daily_start_time: data.daily_start_time || undefined,
    daily_end_time: data.daily_end_time || undefined,
    compensation: {
      amount: stripCommas(data.annual_salary),
      currency: data.salary_currency,
      pay_frequency: data.pay_frequency,
      signup_bonus: data.sign_up_bonus_enabled
        ? data.sign_up_bonus_amount
          ? stripCommas(data.sign_up_bonus_amount)
          : undefined
        : undefined,
      allowances: allowances.length > 0 ? allowances : undefined,
      time_off:
        data.time_off_policy === "specific"
          ? {
              policy_type: "specific",
              annual_leave_days: toNumber(data.annual_leave),
              sick_leave_days: toNumber(data.sick_leave),
            }
          : data.time_off_policy === "minimum_legal"
            ? { policy_type: "minimum_legal" }
            : undefined,
      termination_notice_days: toNumber(data.termination_notice),
      probation_period_days: toNumber(data.probation_period),
    },
    onboarding_documents:
      onboardingDocuments.length > 0 ? onboardingDocuments : undefined,
  };
};

const buildDraftPayload = (
  data: EmployeeCompanyFullType,
  employmentEntity: "business" | "rolla",
  onboardingDocuments: OnboardingDocumentInput[],
): HireDraftInput => {
  const stateName = data.state
    ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
      data.state)
    : undefined;

  const allowances = [
    ...(data.fixed_allowances ?? []).map((a) => ({
      type: "fixed",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
    ...(data.additional_allowances ?? []).map((a) => ({
      type: "additional",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
  ].filter((a) => a.name && a.amount);

  const hasCompensation = !!data.annual_salary || !!data.salary_currency;

  return {
    worker_type: "employee",
    employment_entity: employmentEntity,
    full_name: data.full_name || undefined,
    email: data.email || undefined,
    phone: data.phone || undefined,
    country: data.country || undefined,
    state_province: stateName,
    city: data.city || undefined,
    job_title: data.job_title || undefined,
    department: data.department || undefined,
    manager_name: data.manager || undefined,
    employee_id: data.employee_id || undefined,
    job_description: data.job_description || undefined,
    employment_type: data.employment_type || undefined,
    work_type: data.work_type || undefined,
    start_date: data.start_date || undefined,
    working_hours_per_week: toNumber(data.working_hours_per_week),
    working_days: data.working_days,
    daily_start_time: data.daily_start_time || undefined,
    daily_end_time: data.daily_end_time || undefined,
    compensation: hasCompensation
      ? {
          amount: data.annual_salary
            ? stripCommas(data.annual_salary)
            : undefined,
          currency: data.salary_currency || undefined,
          pay_frequency: data.pay_frequency || undefined,
          signup_bonus: data.sign_up_bonus_enabled
            ? data.sign_up_bonus_amount
              ? stripCommas(data.sign_up_bonus_amount)
              : undefined
            : undefined,
          allowances: allowances.length > 0 ? allowances : undefined,
          time_off:
            data.time_off_policy === "specific"
              ? {
                  policy_type: "specific",
                  annual_leave_days: toNumber(data.annual_leave),
                  sick_leave_days: toNumber(data.sick_leave),
                }
              : data.time_off_policy === "minimum_legal"
                ? { policy_type: "minimum_legal" }
                : undefined,
          termination_notice_days: toNumber(data.termination_notice),
          probation_period_days: toNumber(data.probation_period),
        }
      : undefined,
    onboarding_documents:
      onboardingDocuments.length > 0 ? onboardingDocuments : undefined,
  };
};

const CompanyEntityPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;
  const employmentEntity: "business" | "rolla" =
    location.pathname === "/teams/create/rolla" ||
    location.pathname === "/teams/rolla-entity"
      ? "rolla"
      : ((location.state as { employmentEntity?: "business" | "rolla" })
          ?.employmentEntity ?? "business");

  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  // Set once createHire succeeds so a retry after a failed sendInvitation
  // (e.g. a network blip) only retries the invitation instead of creating a
  // second hire / hitting the duplicate-email 409.
  const [createdHireId, setCreatedHireId] = useState<string | null>(null);

  const methods = useForm<EmployeeCompanyFullType>({
    resolver: zodResolver(employeeCompanyFullSchema),
    defaultValues: initialValues,
    mode: "onTouched",
  });

  const { trigger, handleSubmit } = methods;

  const isLastStep = activeStep === STEPS.length - 1;
  const isFirstStep = activeStep === 0;

  const handleNext = async () => {
    const fieldsToValidate = EMPLOYEE_STEP_FIELDS[activeStep];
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
      navigate("/teams/create/entity");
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
      const onboardingDocuments = await buildOnboardingDocuments(
        data,
        businessId,
      );
      const payload = buildDraftPayload(
        data,
        employmentEntity,
        onboardingDocuments,
      );
      await hiringService.saveDraft(payload, businessId);
      navigate("/onboarding");
    } catch (err) {
      console.error(err);
      showError(getErrorMessage(err));
    } finally {
      setIsSavingDraft(false);
    }
  };

  const onSubmit = async (data: EmployeeCompanyFullType) => {
    if (!businessId) return;
    setIsSubmitting(true);
    try {
      let hireId = createdHireId;
      if (!hireId) {
        const onboardingDocuments = await buildOnboardingDocuments(
          data,
          businessId,
        );
        const payload = buildPayload(
          data,
          employmentEntity,
          onboardingDocuments,
        );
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
        return <EmployeeDetailsStep />;
      case 1:
        return <EmploymentDetailsStep />;
      case 2:
        return <CompensationStep />;
      case 3:
        return <DocumentsStep />;
      case 4:
        return <ReviewStep />;
      default:
        return <EmployeeDetailsStep />;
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
            className=" p-2 text-[#363146] hover:bg-gray-200 rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft />
          </button>

          <div className="flex items-center justify-between w-full">
            {STEPS.map((step, index) => {
              const isCurrent = index === activeStep;
              const isCompleted = index < activeStep;
              return (
                <div key={step} className="flex items-center justify-between gap-2 md:gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${isCompleted || isCurrent
                        ? "bg-[#3C329D] text-white"
                        : "bg-[#EAEAF2] text-[#8B83A4]"
                        }`}
                    >
                      {isCompleted ? (
                        <CheckIcon />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span
                      className={`text-xs md:text-sm whitespace-nowrap ${isCurrent || isCompleted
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
                        className={`h-[1.5px] w-6 md:w-8 ${isCompleted ? "bg-[#3C329D]" : "bg-[#DFDFEA]"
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

        <div className="bg-white border border-[#EBEBEF] rounded p-6 md:p-8 max-w-3xl mx-auto">
          {renderStep()}
        </div>

        <div className="flex items-center gap-4 mt-16 max-w-2xl mx-auto">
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
              <Button
                onClick={handleBack}
                className="flex-1"
                color="WHITE"
              >

                {isFirstStep ? "Cancel" : "Back"}
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 "
              >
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
                message={`You have successfully invited ${methods.getValues("full_name") || "the employee"}.`}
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

export default CompanyEntityPage;
