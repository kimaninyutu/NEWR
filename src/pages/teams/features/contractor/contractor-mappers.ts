import { initialValues } from "./contractor-defaults";
import {
  getStateName,
  stripCommas,
  reverseStateLookup,
  formatDecimalForForm,
  toDateInputValue,
} from "@/utils/lib/hiring-form-utils";
import {
  DOCUMENT_CATEGORIES,
  parseNoticePeriod,
  type ContractorFullType,
  type ContractorType,
  type ExistingContractorFile,
} from "@/utils/lib/form-validation/contractor-validation";
import type {
  Hire,
  HireDocument,
  HireDocumentInput,
  HireDraftInput,
  CreateContractorHireRequest,
  OnboardingDocumentInput,
} from "@/utils/lib/types/hiring.types";

export const toExistingFile = (
  doc: HireDocument | undefined,
): ExistingContractorFile | null =>
  doc
    ? {
        isExisting: true,
        file_key: doc.file_key,
        file_name: doc.file_name,
        content_type: doc.content_type,
        size_bytes: doc.size_bytes,
      }
    : null;

export const mapHireToFormValues = (hire: Hire): ContractorFullType => {
  const terms = hire.compensation?.payment_terms;
  const contractType = hire.compensation?.contract_type;
  const compliance = hire.documents?.find(
    (doc) => doc.category === DOCUMENT_CATEGORIES.COMPLIANCE,
  );
  return {
    ...initialValues,
    full_name: hire.full_name ?? "",
    business_name: hire.contractor?.business_name ?? "",
    email: hire.email ?? "",
    phone: hire.phone ?? "",
    country: hire.country ?? "",
    nationality: hire.nationality ?? "",
    state: reverseStateLookup(hire.country, hire.state_province),
    city: hire.city ?? "",
    job_title: hire.job_title ?? "",
    job_description: hire.job_description ?? "",
    department: hire.department ?? "",
    manager_name: hire.manager_name ?? "",
    notice_period:
      (hire.engagement?.notice_days ??
        hire.compensation?.termination_notice_days) != null
        ? String(
            hire.engagement?.notice_days ??
              hire.compensation?.termination_notice_days,
          )
        : "",
    working_hours_per_week: hire.working_hours_per_week?.toString() ?? "",
    working_days: !hire.working_days?.length
      ? undefined
      : hire.working_days.length === 7
        ? "every_day"
        : hire.working_days.length === 6
          ? "six_days"
          : hire.working_days.length === 5 &&
              hire.working_days.every((day) =>
                ["monday", "tuesday", "wednesday", "thursday", "friday"].includes(day),
              )
            ? "weekdays"
            : "custom",
    scheduled_working_days: hire.working_days?.length
      ? hire.working_days
      : undefined,
    daily_start_time: hire.daily_start_time?.slice(0, 5) ?? "",
    daily_end_time: hire.daily_end_time?.slice(0, 5) ?? "",
    engagement_type: hire.engagement?.type ?? initialValues.engagement_type,
    project_name: hire.engagement?.project_name ?? "",
    expected_completion_date: toDateInputValue(
      hire.engagement?.expected_completion_date,
    ),
    start_date: toDateInputValue(hire.start_date),
    end_date: toDateInputValue(hire.end_date),
    payment_contract_type:
      contractType === "fixed_rate"
        ? "fixed"
        : contractType === "pay_as_you_go"
          ? "pay_as_you_go"
          : undefined,
    rate_type: contractType === "pay_as_you_go" ? "hourly" : "monthly",
    pay_rate: formatDecimalForForm(hire.compensation?.amount),
    pay_rate_currency: hire.compensation?.currency ?? "CAD",
    pay_frequency: (hire.compensation?.pay_frequency ??
      "monthly") as ContractorFullType["pay_frequency"],
    invoice_cycle: terms?.invoice_cycle ?? "last_day_of_month",
    payment_due:
      terms?.payment_due_days != null ? String(terms.payment_due_days) : "0",
    first_payment_date: toDateInputValue(terms?.first_payment_date),
    first_payment_amount_type: (terms?.first_payment_type ??
      "calculated") as ContractorFullType["first_payment_amount_type"],
    custom_payment_amount: formatDecimalForForm(terms?.first_payment_amount),
    client_can_submit_work: terms?.work_submitters?.includes("client") ?? true,
    contractor_can_submit_work:
      terms?.work_submitters?.includes("contractor") ?? true,
    agreement_type:
      hire.agreement?.type === "upload"
        ? "upload"
        : hire.agreement?.type === "rolla_standard"
          ? "standard"
          : undefined,
    contract_name: hire.agreement?.contract_name ?? "",
    agreement_signature: hire.agreement?.client_signature
      ? {
          full_name: hire.agreement.client_signature.signer_name,
          position: hire.agreement.client_signature.signer_title ?? "",
          mode:
            hire.agreement.client_signature.signature_type === "drawn"
              ? "draw"
              : "type",
          signature:
            hire.agreement.client_signature.typed_signature ??
            hire.agreement.client_signature.download_url ??
            "",
        }
      : undefined,
    special_clause: hire.agreement?.special_clause ?? "",
    coverage:
      hire.coverage_option === "full_coverage"
        ? "full"
        : hire.coverage_option === "limited_coverage"
          ? "limited"
          : undefined,
    contract_agreement_file: toExistingFile(
      hire.documents?.find(
        (doc) => doc.category === DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
      ),
    ),
    require_compliance_document: !!compliance,
    compliance_document_file: toExistingFile(compliance),
    additional_documents_file: null,
    additional_documents: [
      ...(hire.documents ?? [])
        .filter((doc) => doc.category === DOCUMENT_CATEGORIES.ADDITIONAL)
        .map((doc) => ({
          name: doc.file_name,
          type: "file" as const,
          file: toExistingFile(doc),
          action_required: "upload_signed_copy" as const,
          business_document: true,
        })),
      ...(hire.onboarding_documents ?? []).map((doc) => ({
        name: doc.title,
        type:
          doc.source_type === "link" ? ("link" as const) : ("file" as const),
        link: doc.url ?? undefined,
        file:
          doc.source_type === "upload"
            ? {
                isExisting: true,
                file_key: doc.file_key,
                file_name: doc.file_name,
                content_type: doc.content_type,
                size_bytes: doc.size_bytes,
              }
            : undefined,
        action_required: doc.action_required,
      })),
    ],
  };
};

export const buildDraftPayload = (
  data: ContractorFullType,
  documents: HireDocumentInput[],
  contractorType: ContractorType = "individual",
  onboardingDocuments: OnboardingDocumentInput[] = [],
): HireDraftInput => {
  const fixed = data.payment_contract_type === "fixed";
  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];
  return {
    worker_type: "contractor",
    contractor_type: contractorType,
    business_name:
      contractorType === "business" ? data.business_name || undefined : null,
    full_name: data.full_name || undefined,
    email: data.email || undefined,
    phone: data.phone || undefined,
    country: data.country || undefined,
    nationality: data.nationality || null,
    state_province: getStateName(data.country, data.state),
    city: data.city || null,
    job_title: data.job_title || undefined,
    department: data.department || null,
    manager_name: data.manager_name || null,
    job_description: data.job_description || null,
    engagement_type: data.engagement_type,
    project_name: data.project_name || null,
    expected_completion_date: data.expected_completion_date || null,
    start_date: data.start_date || undefined,
    end_date: data.end_date || null,
    working_hours_per_week: data.working_hours_per_week
      ? Number(data.working_hours_per_week)
      : null,
    working_days:
      (data.working_days === "custom" ? data.scheduled_working_days : undefined) ??
      (data.working_days
        ? days.slice(
            0,
            data.working_days === "every_day"
              ? 7
              : data.working_days === "six_days"
                ? 6
                : 5,
          )
        : undefined),
    daily_start_time: data.daily_start_time || null,
    daily_end_time: data.daily_end_time || null,
    agreement_type:
      data.agreement_type === "standard"
        ? "rolla_standard"
        : data.agreement_type,
    contract_name: data.contract_name || null,
    special_clause:
      data.agreement_type === "standard" ? data.special_clause || null : null,
    coverage_option:
      data.coverage === "full"
        ? "full_coverage"
        : data.coverage === "limited"
          ? "limited_coverage"
          : null,
    compensation: {
      termination_notice_days: parseNoticePeriod(data.notice_period ?? ""),
      amount: data.pay_rate ? stripCommas(data.pay_rate) : undefined,
      currency: data.pay_rate_currency || undefined,
      pay_frequency: data.pay_frequency || undefined,
      contract_type: data.payment_contract_type
        ? fixed
          ? "fixed_rate"
          : "pay_as_you_go"
        : undefined,
      payment_terms: {
        invoice_cycle: data.invoice_cycle || null,
        payment_due_days:
          data.payment_due !== "" && data.payment_due != null
            ? Number(data.payment_due)
            : null,
        first_payment_date: data.first_payment_date || null,
        first_payment_type: fixed
          ? (data.first_payment_amount_type ?? "calculated")
          : null,
        first_payment_amount:
          fixed &&
          data.first_payment_amount_type === "custom" &&
          data.custom_payment_amount
            ? stripCommas(data.custom_payment_amount)
            : null,
        ...(data.payment_contract_type === "pay_as_you_go"
          ? {
              work_submitters: [
                ...(data.client_can_submit_work ? ["client" as const] : []),
                ...(data.contractor_can_submit_work
                  ? ["contractor" as const]
                  : []),
              ],
            }
          : {}),
      },
    },
    documents,
    onboarding_documents: onboardingDocuments,
  };
};

export const buildPayload = (
  data: ContractorFullType,
  documents: HireDocumentInput[],
  contractorType: ContractorType = "individual",
  onboardingDocuments: OnboardingDocumentInput[] = [],
): CreateContractorHireRequest => {
  const draft = buildDraftPayload(
    data,
    documents,
    contractorType,
    onboardingDocuments,
  );
  return {
    ...draft,
    worker_type: "contractor",
    contractor_type: contractorType,
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    country: data.country,
    job_title: data.job_title,
    start_date: data.start_date,
    engagement_type: data.engagement_type!,
    agreement_type:
      data.agreement_type === "standard" ? "rolla_standard" : "upload",
    compensation: {
      ...draft.compensation,
      amount: stripCommas(data.pay_rate),
      currency: data.pay_rate_currency,
      pay_frequency: data.pay_frequency,
      contract_type:
        data.payment_contract_type === "fixed" ? "fixed_rate" : "pay_as_you_go",
    },
  };
};
