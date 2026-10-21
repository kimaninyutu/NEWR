import type {
  ContractorFullType,
  ExistingContractorFile,
} from "@/utils/lib/form-validation/contractor-validation";
import type { HireDocument } from "@/utils/lib/types/hiring.types";
import {
  reverseStateLookup,
  formatDecimalForForm,
  toDateInputValue,
} from "@/utils/lib/hiring-form-utils";
import type {
  Hire,
  HireDocumentInput,
  HireDraftInput,
} from "@/utils/lib/types/hiring.types";

import {
  DOCUMENT_CATEGORIES,
  contractorPaymentSchema,
  isExistingContractorFile,
} from "@/utils/lib/form-validation/contractor-validation";
import { State } from "country-state-city";
import { hiringService } from "@/api/services/hiring.service";

export const STEPS = [
  "Personal Details",
  "Contract Details",
  "Payment",
  "Compliance",
  "Review",
];

export const STEP_WIDTHS = [
  "max-w-[584px]",
  "max-w-[584px]",
  "max-w-[584px]",
  "max-w-[584px]",
  "max-w-[700px]",
];

export const STEP_HEADINGS = [
  {
    title: "Personal Details",
    sub: "Add basic information to create their profile",
  },
  {
    title: "Contract Details",
    sub: "Enter the job-related information for this contractor.",
  },
  {
    title: "Payment",
    sub: "Manage contractor rates, stipends, and bonuses",
  },
  {
    title: "Compliance Documents",
    sub: "Ensure compliance by uploading contractor agreements, and other required documents.",
  },
  {
    title: "Contract Review",
    sub: "Review contract terms and agreements to ensure accuracy",
  },
];

export type { ContractorType } from "@/utils/lib/form-validation/contractor-validation";


export const initialValues: ContractorFullType = {
  full_name: "",
  email: "",
  phone: "",
  country: "",
  state: "",
  city: "",

  job_title: "",
  job_description: "",
  department: "",
  manager_name: "",
  engagement_type: "fixed_term",
  project_name: "",
  expected_completion_date: "",
  working_hours_per_week: "",
  working_days: "weekdays",
  daily_start_time: "",
  daily_end_time: "",
  devices: [],
  additional_documents: [],
  start_date: "",
  end_date: "",

  rate_type: "hourly",
  pay_rate: "",
  pay_rate_currency: "CAD",
  pay_frequency: "monthly",
  payment_due: "Same Day",
  first_payment_date: "",
  first_payment_amount_type: "calculated",
  custom_payment_amount: "",

  contract_agreement_file: null,
  require_compliance_document: false,
  compliance_document_file: null,
  additional_documents_file: null,
};

// Monetary fields are comma-tolerant in the UI/validation but the API
// expects a plain decimal string, so thousands separators must be stripped.
export const stripCommas = (value: string) => value.replace(/,/g, "");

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

// Reverses buildDraftPayload/the onSubmit payload — used to pre-fill the
// wizard when resuming a saved draft.
export const mapHireToFormValues = (hire: Hire): ContractorFullType => {
  const complianceDoc = hire.documents?.find(
    (d) => d.category === DOCUMENT_CATEGORIES.COMPLIANCE,
  );

  return {
    ...initialValues,
    full_name: hire.full_name ?? "",
    email: hire.email ?? "",
    phone: hire.phone ?? "",
    country: hire.country ?? "",
    state: reverseStateLookup(hire.country, hire.state_province),
    city: hire.city ?? "",

    job_title: hire.job_title ?? "",
    job_description: hire.job_description ?? "",
    department: hire.department ?? "",
    manager_name: hire.manager_name ?? "",
    working_hours_per_week: hire.working_hours_per_week?.toString() ?? "",
    working_days: hire.working_days?.length === 7 ? "every_day" : hire.working_days?.length === 6 ? "six_days" : "weekdays",
    daily_start_time: hire.daily_start_time?.slice(0, 5) ?? "",
    daily_end_time: hire.daily_end_time?.slice(0, 5) ?? "",
    engagement_type: hire.end_date ? "fixed_term" : "ongoing",
    start_date: toDateInputValue(hire.start_date),
    end_date: toDateInputValue(hire.end_date),

    rate_type: contractorPaymentSchema.shape.rate_type.safeParse(hire.compensation?.rate_type).data ?? "hourly",
    pay_rate: formatDecimalForForm(hire.compensation?.amount),
    pay_rate_currency: hire.compensation?.currency || "CAD",
    pay_frequency: contractorPaymentSchema.shape.pay_frequency.safeParse(hire.compensation?.pay_frequency).data ?? "monthly",
    payment_due: hire.compensation?.payment_terms?.payment_due || "Same Day",
    first_payment_date: toDateInputValue(
      hire.compensation?.payment_terms?.first_payment_date,
    ),
    first_payment_amount_type:
      (hire.compensation?.payment_terms
        ?.first_payment_type as ContractorFullType["first_payment_amount_type"]) ??
      "calculated",
    custom_payment_amount: formatDecimalForForm(
      hire.compensation?.payment_terms?.first_payment_amount,
    ),

    contract_agreement_file: toExistingFile(
      hire.documents?.find(
        (d) => d.category === DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
      ),
    ),
    require_compliance_document: !!complianceDoc,
    compliance_document_file: toExistingFile(complianceDoc),
    additional_documents_file: toExistingFile(
      hire.documents?.find(
        (d) => d.category === DOCUMENT_CATEGORIES.ADDITIONAL,
      ),
    ),
  };
};

export const buildDraftPayload = (
  data: ContractorFullType,
  documents: HireDocumentInput[],
): HireDraftInput => {
  const hasCompensation = !!data.pay_rate || !!data.pay_rate_currency;
  const stateName = data.state
    ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
      data.state)
    : null;

  return {
    worker_type: "contractor",
    full_name: data.full_name || undefined,
    email: data.email || undefined,
    phone: data.phone || undefined,
    country: data.country || undefined,
    state_province: stateName,
    city: data.city || null,
    job_title: data.job_title || undefined,
    job_description: data.job_description || null,
    start_date: data.start_date || undefined,
    end_date: data.end_date || null,
    // amount/currency/pay_frequency/rate_type are required once compensation
    // is sent at all, so they still omit-if-blank rather than null — there's
    // no documented way to "clear" a required field, only to leave it unset.
    compensation: hasCompensation
      ? {
          amount: data.pay_rate ? stripCommas(data.pay_rate) : undefined,
          currency: data.pay_rate_currency || undefined,
          pay_frequency: data.pay_frequency || undefined,
          rate_type: data.rate_type || undefined,
          payment_terms: {
            payment_due: data.payment_due || null,
            first_payment_date: data.first_payment_date || null,
            first_payment_type: data.first_payment_amount_type ?? null,
            first_payment_amount:
              data.first_payment_amount_type === "custom"
                ? data.custom_payment_amount
                  ? stripCommas(data.custom_payment_amount)
                  : null
                : null,
          },
        }
      : undefined,
    documents,
  };
};

// Turns a compliance-step field's current value into the API document
// shape — a fresh File is uploaded, an existing reference passes through
// unchanged, and an empty field is omitted.
export const resolveDocument = async (
  value: unknown,
  category: string,
  businessId: string,
): Promise<HireDocumentInput | null> => {
  if (value instanceof File) {
    return hiringService.uploadDocument(value, category, businessId);
  }
  if (isExistingContractorFile(value)) {
    return {
      category,
      file_key: value.file_key,
      file_name: value.file_name,
      content_type: value.content_type,
      size_bytes: value.size_bytes,
    };
  }
  return null;
};

// Resolves all three compliance-step fields into the API's document shape —
// shared by the draft-save and submit paths so a draft carries the same
// selected documents as a submitted hire.
export const resolveDocuments = async (
  data: ContractorFullType,
  businessId: string,
): Promise<HireDocumentInput[]> =>
  (
    await Promise.all([
      resolveDocument(
        data.contract_agreement_file,
        DOCUMENT_CATEGORIES.CONTRACT_AGREEMENT,
        businessId,
      ),
      data.require_compliance_document
        ? resolveDocument(
            data.compliance_document_file,
            DOCUMENT_CATEGORIES.COMPLIANCE,
            businessId,
          )
        : Promise.resolve(null),
      resolveDocument(
        data.additional_documents_file,
        DOCUMENT_CATEGORIES.ADDITIONAL,
        businessId,
      ),
      ...(data.additional_documents ?? [])
        .filter((document) => document.type === "file")
        .map((document) => resolveDocument(document.file, DOCUMENT_CATEGORIES.ADDITIONAL, businessId)),
    ])
  ).filter((doc): doc is HireDocumentInput => doc !== null);
