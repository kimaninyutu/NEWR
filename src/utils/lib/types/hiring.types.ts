export interface BaseResponse<T = undefined> {
  status: "success" | "error";
  message: string;
  data: T;
}

export interface MetadataOption {
  key: string;
  label: string;
}

export interface HireMetadata {
  worker_types: MetadataOption[];
  employment_entities: MetadataOption[];
  categories: MetadataOption[];
  statuses: MetadataOption[];
  onboarding_completion: MetadataOption[];
  employment_types: MetadataOption[];
  work_types: MetadataOption[];
  pay_frequencies: MetadataOption[];
  contractor_rate_types: MetadataOption[];
  weekdays: MetadataOption[];
  document_categories: MetadataOption[];
  allowance_types: MetadataOption[];
  time_off_policy_types: MetadataOption[];
  first_payment_types: MetadataOption[];
  currencies: MetadataOption[];
  uploads: {
    accepted_mime_types: string[];
    max_size_bytes: number;
  };
}

export type HireMetadataResponse = BaseResponse<HireMetadata>;

// --- Document upload ---
export interface HireDocumentPresignedUrlRequest {
  file_name: string;
  content_type: string;
  category: string;
  size_bytes: number;
}

export interface HireDocumentPresignedUrlData {
  upload_url: string;
  file_key: string;
  expires_at: string;
  method: string;
  headers: Record<string, string>;
}

export type HireDocumentPresignedUrlResponse =
  BaseResponse<HireDocumentPresignedUrlData>;

export interface HireDocumentInput {
  category: string;
  file_key: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
}

export interface HireDocument {
  document_id: string;
  category: string;
  file_key: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  download_url: string;
  download_url_expires_at: string;
  created_at: string;
}

// --- Employee onboarding document upload ---
// Separate from contractor compliance documents above — its own presign
// endpoint, and each item is either an uploaded file or a plain link.
export interface OnboardingDocumentPresignedUrlRequest {
  file_name: string;
  content_type: string;
  size_bytes: number;
}

export type OnboardingDocumentPresignedUrlResponse =
  BaseResponse<HireDocumentPresignedUrlData>;

export type OnboardingDocumentSourceType = "upload" | "link";

export interface OnboardingDocumentInput {
  title: string;
  source_type: OnboardingDocumentSourceType;
  file_key?: string;
  file_name?: string;
  content_type?: string;
  size_bytes?: number;
  url?: string;
}

export interface OnboardingDocument {
  document_id: string;
  title: string;
  source_type: OnboardingDocumentSourceType;
  file_key: string | null;
  file_name: string | null;
  content_type: string | null;
  size_bytes: number | null;
  url: string | null;
  download_url: string | null;
  download_url_expires_at: string | null;
  created_at: string;
}

// --- Compensation ---
export interface AllowanceInput {
  type: string;
  name: string;
  amount: string;
  frequency: string;
}

export interface TimeOffInput {
  policy_type: string;
  annual_leave_days?: number | null;
  sick_leave_days?: number | null;
}

// All fields are nullable per business-hires-api.md's request field table —
// a PATCH must be able to send an explicit null to clear any of them.
export interface PaymentTermsInput {
  payment_due?: string | null;
  // Free-text payment date, distinct from the calendar first_payment_date
  // below (e.g. "15th of each month"). Not currently collected by the form.
  payment_date?: string | null;
  first_payment_date?: string | null;
  first_payment_type?: string | null;
  first_payment_amount?: string | null;
}

export interface HireCompensation {
  amount: string | null;
  currency: string | null;
  pay_frequency: string | null;
  rate_type: string | null;
  signup_bonus: string | null;
  allowances: AllowanceInput[];
  time_off: TimeOffInput | null;
  termination_notice_days: number | null;
  probation_period_days: number | null;
  payment_terms: PaymentTermsInput | null;
}

// --- Create hire request ---
export type HireStatus = "draft" | "submitted";

export interface CreateEmployeeHireRequest {
  status?: HireStatus;
  worker_type: "employee";
  employment_entity: "business" | "rolla";
  full_name: string;
  email: string;
  phone: string;
  country: string;
  state_province?: string | null;
  city?: string | null;
  job_title: string;
  department?: string | null;
  manager_name?: string | null;
  employee_id?: string | null;
  job_description?: string | null;
  employment_type: string;
  work_type: string;
  start_date: string;
  working_hours_per_week?: number | null;
  working_days?: string[];
  daily_start_time?: string | null;
  daily_end_time?: string | null;
  compensation: {
    amount: string;
    currency: string;
    pay_frequency: string;
    signup_bonus?: string | null;
    allowances?: AllowanceInput[];
    time_off?: TimeOffInput | null;
    termination_notice_days?: number | null;
    probation_period_days?: number | null;
  };
  onboarding_documents?: OnboardingDocumentInput[];
}

export interface CreateContractorHireRequest {
  status?: HireStatus;
  worker_type: "contractor";
  full_name: string;
  email: string;
  phone: string;
  country: string;
  state_province?: string | null;
  city?: string | null;
  job_title: string;
  department?: string | null;
  manager_name?: string | null;
  job_description?: string | null;
  start_date: string;
  end_date?: string | null;
  compensation: {
    amount: string;
    currency: string;
    pay_frequency: string;
    rate_type: string;
    termination_notice_days?: number | null;
    payment_terms?: PaymentTermsInput | null;
  };
  documents?: HireDocumentInput[];
}

export type CreateHireRequest =
  CreateEmployeeHireRequest | CreateContractorHireRequest;

// A draft may omit any form field — only worker_type is required by the API.
// This same shape is reused for PATCH updates (see UpdateHireRequest below),
// where omitting a field preserves its current server value but explicit
// null clears it — so every field the API documents as nullable stays
// nullable here, not just optional. Payload builders must send null/[]
// instead of undefined to actually clear one on an update.
export interface HireDraftInput {
  worker_type: HireWorkerType;
  employment_entity?: "business" | "rolla";
  full_name?: string;
  email?: string;
  phone?: string;
  country?: string;
  state_province?: string | null;
  city?: string | null;
  job_title?: string;
  department?: string | null;
  manager_name?: string | null;
  employee_id?: string | null;
  job_description?: string | null;
  employment_type?: string;
  work_type?: string;
  start_date?: string;
  end_date?: string | null;
  working_hours_per_week?: number | null;
  working_days?: string[];
  daily_start_time?: string | null;
  daily_end_time?: string | null;
  compensation?: {
    amount?: string;
    currency?: string;
    pay_frequency?: string;
    rate_type?: string;
    signup_bonus?: string | null;
    allowances?: AllowanceInput[];
    time_off?: TimeOffInput | null;
    termination_notice_days?: number | null;
    probation_period_days?: number | null;
    payment_terms?: PaymentTermsInput | null;
  };
  documents?: HireDocumentInput[];
  onboarding_documents?: OnboardingDocumentInput[];
}

export type CreateHireDraftRequest = HireDraftInput & { status: "draft" };

// PATCH /hires/:hire_id — partial update of a draft or incomplete submitted
// hire. Sending status: "submitted" finalizes a draft in the same request.
export type UpdateHireRequest = HireDraftInput & { status?: HireStatus };

// --- Hire record (GET responses) ---
export type HireWorkerType = "employee" | "contractor";
export type HireCategory = "direct_employee" | "global_employee" | "contractor";

// Only `worker_type` is guaranteed present on every hire (see HireDraftInput).
// A draft may omit every other field, including all of `compensation`, and
// `category` is derived server-side to `null` for an incomplete draft — see
// business-hires-api.md's "Derived category" section and request field table.
export interface Hire {
  hire_id: string;
  business_id: string;
  status: HireStatus;
  worker_type: HireWorkerType;
  employment_entity: "business" | "rolla" | null;
  category: HireCategory | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  state_province: string | null;
  city: string | null;
  job_title: string | null;
  department: string | null;
  manager_name: string | null;
  employee_id: string | null;
  job_description: string | null;
  employment_type: string | null;
  work_type: string | null;
  start_date: string | null;
  end_date: string | null;
  working_hours_per_week: number | null;
  working_days: string[];
  daily_start_time: string | null;
  daily_end_time: string | null;
  compensation: HireCompensation | null;
  onboarding_completed: boolean;
  onboarding_completed_at: string | null;
  invited_at: string | null;
  invitation_expires_at: string | null;
  invitation_queued_at: string | null;
  documents: HireDocument[];
  // Roster-list responses omit this field entirely.
  onboarding_documents?: OnboardingDocument[];
  created_at: string;
  updated_at: string;
}

export type CreateHireResponse = BaseResponse<{
  hire: Hire;
  invitation_queued: boolean | null;
}>;
export type GetHireResponse = BaseResponse<{ hire: Hire }>;
export type SendHireInvitationResponse = BaseResponse<{
  hire: Hire;
  invitation_queued: boolean;
}>;

export interface ListHiresQuery {
  category?: HireCategory;
  status?: HireStatus;
  onboarding_completed?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface HiresCounts {
  all: number;
  direct_employee: number;
  global_employee: number;
  contractor: number;
  onboarding_completed: number;
  onboarding_incomplete: number;
  draft: number;
  submitted: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export type ListHiresResponse = BaseResponse<{
  hires: Hire[];
  counts: HiresCounts;
  pagination: Pagination;
}>;
