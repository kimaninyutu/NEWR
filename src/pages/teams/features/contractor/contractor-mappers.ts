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
  contractorPaymentSchema,
  parseNoticePeriod,
  type ContractorFullType,
  type ExistingContractorFile,
} from "@/utils/lib/form-validation/contractor-validation";
import type {
  Hire,
  HireDocument,
  HireDocumentInput,
  HireDraftInput,
  CreateContractorHireRequest,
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
    notice_period:
      hire.compensation?.termination_notice_days != null
        ? `${hire.compensation.termination_notice_days} Days`
        : "",
    working_hours_per_week: hire.working_hours_per_week?.toString() ?? "",
    working_days:
      hire.working_days?.length === 7
        ? "every_day"
        : hire.working_days?.length === 6
          ? "six_days"
          : "weekdays",
    daily_start_time: hire.daily_start_time?.slice(0, 5) ?? "",
    daily_end_time: hire.daily_end_time?.slice(0, 5) ?? "",
    engagement_type: hire.end_date ? "fixed_term" : "ongoing",
    start_date: toDateInputValue(hire.start_date),
    end_date: toDateInputValue(hire.end_date),

    rate_type:
      contractorPaymentSchema.shape.rate_type.safeParse(
        hire.compensation?.rate_type,
      ).data ?? "hourly",
    pay_rate: formatDecimalForForm(hire.compensation?.amount),
    pay_rate_currency: hire.compensation?.currency || "CAD",
    pay_frequency:
      contractorPaymentSchema.shape.pay_frequency.safeParse(
        hire.compensation?.pay_frequency,
      ).data ?? "monthly",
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
  const stateName = getStateName(data.country, data.state);

  return {
    worker_type: "contractor",
    full_name: data.full_name || undefined,
    email: data.email || undefined,
    phone: data.phone || undefined,
    country: data.country || undefined,
    state_province: stateName,
    city: data.city || null,
    job_title: data.job_title || undefined,
    department: data.department || null,
    manager_name: data.manager_name || null,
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
          termination_notice_days: parseNoticePeriod(data.notice_period ?? ""),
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

export const buildPayload = (
  data: ContractorFullType,
  documents: HireDocumentInput[],
): CreateContractorHireRequest => {
  const stateName = getStateName(data.country, data.state);

  const payload: CreateContractorHireRequest = {
    worker_type: "contractor",
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    country: data.country,
    state_province: stateName,
    city: data.city || null,
    job_title: data.job_title,
    department: data.department || null,
    manager_name: data.manager_name || null,
    job_description: data.job_description || null,
    start_date: data.start_date,
    end_date: data.end_date || null,
    compensation: {
      amount: stripCommas(data.pay_rate),
      currency: data.pay_rate_currency,
      pay_frequency: data.pay_frequency,
      rate_type: data.rate_type,
      termination_notice_days: parseNoticePeriod(data.notice_period ?? ""),
      payment_terms: {
        payment_due: data.payment_due || null,
        first_payment_date: data.first_payment_date || null,
        first_payment_type: data.first_payment_amount_type ?? "calculated",
        first_payment_amount:
          data.first_payment_amount_type === "custom"
            ? data.custom_payment_amount
              ? stripCommas(data.custom_payment_amount)
              : null
            : null,
      },
    },
    documents,
  };

  return payload;
};
