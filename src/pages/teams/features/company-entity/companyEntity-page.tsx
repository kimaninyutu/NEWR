import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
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
import { selectBusinessId, selectKybData } from "@/utils/lib/store/business-store/businessSlice";
import {
  reverseStateLookup,
  formatDecimalForForm,
  toDateInputValue,
} from "@/utils/lib/hiring-form-utils";
import type {
  CreateEmployeeHireRequest,
  Hire,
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
import ContractSigningStep from "./components/contract-signing-step";
import Button from "@/components/shared/form/button";

const STEPS = [
  "Personal Details",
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
  deductions: [],
  devices: [],
  dental_benefit_code: "",
  personal_leave: "",
  maternity_paternity_leave: "",
  parental_leave: "",
  time_off_policy: "specific",
  sick_leave: "",
  annual_leave: "",
  termination_notice: "",
  probation_period: "",

  documents: [],
};

// Reverses buildPayload/buildDraftPayload — used to pre-fill the wizard
// when resuming a saved draft.
const mapHireToFormValues = (hire: Hire): EmployeeCompanyFullType => {
  const fixedAllowances =
    hire.compensation?.allowances?.filter((a) => a.type === "fixed") ?? [];
  const additionalAllowances =
    hire.compensation?.allowances?.filter((a) => a.type !== "fixed") ?? [];

  return {
    full_name: hire.full_name ?? "",
    email: hire.email ?? "",
    phone: hire.phone ?? "",
    country: hire.country ?? "",
    state: reverseStateLookup(hire.country, hire.state_province),
    city: hire.city ?? "",

    job_title: hire.job_title ?? "",
    department: hire.department ?? "",
    manager: hire.manager_name ?? "",
    job_description: hire.job_description ?? "",
    employment_type: hire.employment_type || "full_time",
    start_date: toDateInputValue(hire.start_date),
    work_type: hire.work_type || "physical",
    employee_id: hire.employee_id ?? "",
    working_hours_per_week: hire.working_hours_per_week
      ? String(hire.working_hours_per_week)
      : "",
    working_days: hire.working_days ?? [],
    daily_start_time: hire.daily_start_time ?? "",
    daily_end_time: hire.daily_end_time ?? "",

    annual_salary: formatDecimalForForm(hire.compensation?.amount),
    compensation_type: "salary",
    salary_currency: hire.compensation?.currency || "CAD",
    pay_frequency: hire.compensation?.pay_frequency || "monthly",
    sign_up_bonus_enabled: !!hire.compensation?.signup_bonus,
    sign_up_bonus_amount: formatDecimalForForm(hire.compensation?.signup_bonus),
    fixed_allowances: fixedAllowances.map((a) => ({
      name: a.name,
      amount: formatDecimalForForm(a.amount),
      frequency: a.frequency,
    })),
    additional_allowances: additionalAllowances.map((a) => ({
      name: a.name,
      amount: formatDecimalForForm(a.amount),
      frequency: a.frequency,
    })),
    time_off_policy:
      hire.compensation?.time_off?.policy_type === "minimum_legal"
        ? "minimum_legal"
        : "specific",
    sick_leave: hire.compensation?.time_off?.sick_leave_days
      ? String(hire.compensation.time_off.sick_leave_days)
      : "",
    annual_leave: hire.compensation?.time_off?.annual_leave_days
      ? String(hire.compensation.time_off.annual_leave_days)
      : "",
    termination_notice: hire.compensation?.termination_notice_days
      ? String(hire.compensation.termination_notice_days)
      : "",
    probation_period: hire.compensation?.probation_period_days
      ? String(hire.compensation.probation_period_days)
      : "",

    documents: (hire.onboarding_documents ?? []).map((doc) => ({
      name: doc.title,
      type: doc.source_type === "link" ? "link" : "file",
      file_name: doc.file_name ?? undefined,
      content_type: doc.content_type ?? undefined,
      file_key: doc.file_key ?? undefined,
      size_bytes: doc.size_bytes ?? undefined,
      link: doc.url ?? undefined,
    })),
  };
};

// null (not undefined) so a cleared numeric field is sent as an explicit
// clear on a PATCH update rather than dropped from the JSON body, which
// would leave the server's prior value untouched.
const toNumber = (value?: string): number | null => {
  if (!value) return null;
  const num = Number(value);
  return isNaN(num) ? null : num;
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
    } else if (doc.type === "file" && doc.file_key) {
      // Already uploaded on a previous save of this draft — pass the
      // existing reference through instead of re-uploading it.
      documents.push({
        title: doc.name,
        source_type: "upload",
        file_key: doc.file_key,
        file_name: doc.file_name,
        content_type: doc.content_type,
        size_bytes: doc.size_bytes,
      });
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
    : null;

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
    city: data.city || null,
    job_title: data.job_title,
    department: data.department || null,
    manager_name: data.manager || null,
    employee_id: data.employee_id || null,
    job_description: data.job_description || null,
    employment_type: data.employment_type,
    work_type: data.work_type,
    start_date: data.start_date,
    working_hours_per_week: toNumber(data.working_hours_per_week),
    working_days: data.working_days,
    daily_start_time: data.daily_start_time || null,
    daily_end_time: data.daily_end_time || null,
    compensation: {
      amount: stripCommas(data.annual_salary),
      currency: data.salary_currency,
      pay_frequency: data.pay_frequency,
      signup_bonus: data.sign_up_bonus_enabled
        ? data.sign_up_bonus_amount
          ? stripCommas(data.sign_up_bonus_amount)
          : null
        : null,
      allowances,
      time_off:
        data.time_off_policy === "specific"
          ? {
              policy_type: "specific",
              annual_leave_days: toNumber(data.annual_leave),
              sick_leave_days: toNumber(data.sick_leave),
            }
          : data.time_off_policy === "minimum_legal"
            ? { policy_type: "minimum_legal" }
            : null,
      termination_notice_days: toNumber(data.termination_notice),
      probation_period_days: toNumber(data.probation_period),
    },
    onboarding_documents: onboardingDocuments,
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
    : null;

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
    city: data.city || null,
    job_title: data.job_title || undefined,
    department: data.department || null,
    manager_name: data.manager || null,
    employee_id: data.employee_id || null,
    job_description: data.job_description || null,
    employment_type: data.employment_type || undefined,
    work_type: data.work_type || undefined,
    start_date: data.start_date || undefined,
    working_hours_per_week: toNumber(data.working_hours_per_week),
    working_days: data.working_days,
    daily_start_time: data.daily_start_time || null,
    daily_end_time: data.daily_end_time || null,
    // amount/currency/pay_frequency are required once compensation is sent
    // at all, so they still omit-if-blank rather than null — there's no
    // documented way to "clear" a required field, only to leave it unset.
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
              : null
            : null,
          allowances,
          time_off:
            data.time_off_policy === "specific"
              ? {
                  policy_type: "specific",
                  annual_leave_days: toNumber(data.annual_leave),
                  sick_leave_days: toNumber(data.sick_leave),
                }
              : data.time_off_policy === "minimum_legal"
                ? { policy_type: "minimum_legal" }
                : null,
          termination_notice_days: toNumber(data.termination_notice),
          probation_period_days: toNumber(data.probation_period),
        }
      : undefined,
    onboarding_documents: onboardingDocuments,
  };
};

const CompanyEntityPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: draftId } = useParams<{ id?: string }>();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;
  const businessDetails = useSelector(selectKybData);
  const employmentEntity: "business" | "rolla" =
    location.pathname === "/teams/create/rolla" ||
    location.pathname === "/teams/rolla-entity" ||
    location.pathname.startsWith("/teams/create/rolla/")
      ? "rolla"
      : ((location.state as { employmentEntity?: "business" | "rolla" })
          ?.employmentEntity ?? "business");

  const [activeStep, setActiveStep] = useState(0);
  const isCompanyCompensation = employmentEntity === "business" && activeStep === 2;
  const isCompanyDocumentation = employmentEntity === "business" && activeStep === 3;
  const isCompanyReview = employmentEntity === "business" && activeStep === 4;
  const isRollaReview = employmentEntity === "rolla" && activeStep === 4;
  const isCompanyDesignStep = isCompanyCompensation || isCompanyDocumentation || isCompanyReview;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(!!draftId);
  // Tracks the hire this wizard is writing to — seeded from the route when
  // resuming a draft, or set once createHire succeeds so a retry after a
  // failed sendInvitation (e.g. a network blip) only retries the invitation
  // instead of creating a second hire / hitting the duplicate-email 409.
  const [hireId, setHireId] = useState<string | null>(draftId ?? null);

  const methods = useForm<EmployeeCompanyFullType>({
    resolver: zodResolver(employeeCompanyFullSchema),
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
      navigate(draftId ? "/onboarding" : "/teams/create/entity");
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

  const onSubmit = async (data: EmployeeCompanyFullType) => {
    if (!businessId) return;
    setIsSubmitting(true);
    try {
      let currentHireId = hireId;
      const onboardingDocuments = await buildOnboardingDocuments(
        data,
        businessId,
      );
      if (currentHireId) {
        const payload = buildPayload(
          data,
          employmentEntity,
          onboardingDocuments,
        );
        await hiringService.updateHire(
          currentHireId,
          { ...payload, status: "submitted" },
          businessId,
        );
      } else {
        const payload = buildPayload(
          data,
          employmentEntity,
          onboardingDocuments,
        );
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
        return <EmployeeDetailsStep />;
      case 1:
        return <EmploymentDetailsStep />;
      case 2:
        return <CompensationStep />;
      case 3:
        return <DocumentsStep />;
      case 4:
        return isRollaReview ? <ContractSigningStep companyName={businessDetails.business_name} /> : <ReviewStep />;
      default:
        return <EmployeeDetailsStep />;
    }
  };

  const { title, sub } = STEP_HEADINGS[activeStep];
  const footerButtons = isLastStep ? (
    <>
      <Button onClick={handleSaveDraft} disabled={isSavingDraft} className={isCompanyReview ? "h-9 min-w-0 flex-1 px-3 py-0 text-xs whitespace-nowrap" : "flex-1"} color="WHITE">
        {isSavingDraft ? "Saving..." : "Save as Draft"}
      </Button>
      <Button onClick={handleNext} disabled={isSubmitting} className={isCompanyReview ? "h-9 min-w-0 flex-1 px-3 py-0 text-xs whitespace-nowrap" : "flex-1"}>
        {isSubmitting ? "Submitting..." : "Send Onboarding Invite"}
      </Button>
    </>
  ) : (
    <>
      <Button onClick={handleBack} className="flex-1" color="WHITE">
        {isFirstStep ? "Cancel" : "Back"}
      </Button>
      <Button onClick={handleNext} className="flex-1">Continue</Button>
    </>
  );

  if (isLoadingDraft) {
    return (
      <div className="w-full bg-[#F9F9FB] min-h-screen py-6 px-4">
        <div className="max-w-3xl mx-auto space-y-3 mt-8">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 rounded bg-[#EEEEF4] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div
        className={`w-full bg-[#F9F9FB] min-h-screen px-4 ${isCompanyDesignStep ? "py-8" : "py-6"}`}
      >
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
                        isCurrent
                          ? "font-semibold text-[#3C329D]"
                          : isCompleted
                            ? "text-[#1D1A27]"
                            : "text-[#8B83A4]"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div className="flex items-center justify-center px-1 md:px-2">
                      <div
                        className={`h-[1.5px] w-6  ${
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
          <p
            className={`text-sm text-[#514A68] ${isCompanyDesignStep ? "mt-4" : "mt-1"}`}
          >
            {sub}
          </p>
        </div>

        {activeStep === 3 && (
          <section
            aria-labelledby="employment-contract-title"
            className="mx-auto mb-8 w-full max-w-[560px] rounded-lg border border-[#DFDFEA] bg-white p-6 text-[#514A68] sm:p-10"
          >
            <h2
              id="employment-contract-title"
              className="text-lg font-semibold text-[#514A68]"
            >
              Employment contract
            </h2>
            <p className="mt-3 text-sm text-[#514A68]">
              We&apos;ll generate the employment contract based on the
              employment and compensation details provided. The employee will
              review and sign it during onboarding.
            </p>
          </section>
        )}

        <div
          className={isRollaReview ? "mx-auto max-w-[1100px]" : `bg-white border border-[#EBEBEF] rounded mx-auto ${isCompanyDesignStep ? "max-w-[600px] p-6" : "p-6 md:p-8 max-w-3xl"}`}
        >
          {renderStep()}
          {isCompanyReview && (
            <div className="mt-8 border-t border-[#EEEEF4] pt-6">
              <div className="mx-auto flex max-w-[400px]">{footerButtons}</div>
            </div>
          )}
        </div>

        {!isCompanyReview && !isRollaReview && (
          <div
            className={`flex items-center gap-8 mx-auto ${isCompanyCompensation ? "mt-8 max-w-[600px]" : isCompanyDocumentation ? "mt-12 max-w-[600px]" : "mt-16 max-w-2xl"}`}
          >
            {footerButtons}
          </div>
        )}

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
