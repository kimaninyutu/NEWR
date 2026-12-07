export interface BaseResponse<T = undefined> {
  status: "success" | "error";
  message: string;
  code?: string;
  data: T;
}

export interface HireDepartment {
  id: string;
  name: string;
}

export interface MetadataOption {
  key: string;
  label: string;
}

export interface HireLeaveRequest {
  leave_id: string;
  hire_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
  notes: string | null;
  status: string;
  documents: {
    file_name: string;
    content_type: string;
    size_bytes: number;
    download_url: string;
    download_url_expires_at: string;
  }[];
  decision_note: string | null;
  decided_at: string | null;
  cancelled_at: string | null;
  created_at: string;
}

export interface HireLeaveData {
  requests: HireLeaveRequest[];
  summary: {
    year: number;
    pending_requests: number;
    entitlements: Record<string, number | null>;
    used: Record<string, number>;
    // Approved days starting this year, including those still to come.
    days_used: number;
    // Approved days from today on, within this year.
    days_upcoming: number;
    annual: {
      entitlement: number | null;
      used: number;
      available: number | null;
    };
  };
}
export type HireLeaveResponse = BaseResponse<HireLeaveData>;

export interface HireMetadata {
  worker_types: MetadataOption[];
  employment_entities: MetadataOption[];
  categories: MetadataOption[];
  statuses: MetadataOption[];
  onboarding_completion: MetadataOption[];
  employment_types: MetadataOption[];
  work_types: MetadataOption[];
  pay_frequencies: MetadataOption[];
  required_actions: MetadataOption[];
  reviewers: MetadataOption[];
  compensation_types: MetadataOption[];
  deduction_types: MetadataOption[];
  supported_countries: MetadataOption[];
  contractor_countries: MetadataOption[];
  submitted_document_kinds: MetadataOption[];
  document_review_statuses: MetadataOption[];
  sin_statuses: MetadataOption[];
  contractor_types: MetadataOption[];
  engagement_types: MetadataOption[];
  contract_types: MetadataOption[];
  agreement_types: MetadataOption[];
  coverage_options: MetadataOption[];
  invoice_cycles: MetadataOption[];
  work_submitters: MetadataOption[];
  signature_types: MetadataOption[];
  onboarding_document_source_types: MetadataOption[];
  onboarding_document_actions: MetadataOption[];
  import_columns: (MetadataOption & { required: boolean })[];
  import_statuses: MetadataOption[];
  leave_types: MetadataOption[];
  leave_statuses: MetadataOption[];
  quote_statuses: MetadataOption[];
  quote_line_item_categories: MetadataOption[];
  quote_cadences: MetadataOption[];
  active_editable_fields: string[];
  max_payment_due_days: number;
  max_onboarding_documents: number;
  import_max_rows: number;
  max_leave_documents: number;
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

export interface HireCountryDocument extends MetadataOption {
  kind: "number" | "upload";
  required: boolean | "when_no_sin";
}

export interface HireCountryConfiguration {
  country: string;
  provinces: MetadataOption[];
  tax_number: { label: string; format: "sin" | "ssn" } | null;
  t4_dental_codes: { key: number; label: string }[];
  statutory_documents: HireCountryDocument[];
  contractor_documents: {
    individual: HireCountryDocument[];
    business: HireCountryDocument[];
  };
  bank_fields: (MetadataOption & { pattern: string; optional?: boolean })[];
}

export type HireCountryConfigurationResponse =
  BaseResponse<HireCountryConfiguration>;

export interface HireSignature {
  signature_id: string;
  party: string;
  signer_name: string;
  signer_title: string | null;
  signature_type: "typed" | "drawn";
  typed_signature: string | null;
  download_url: string | null;
  download_url_expires_at: string | null;
  signed_at: string;
}

export type HireSignatureInput = {
  signer_name: string;
  signer_title?: string;
  authorized: true;
} & (
  | { signature_type: "typed"; typed_signature: string }
  | {
      signature_type: "drawn";
      file_key: string;
      file_name: string;
      content_type: "image/png";
      size_bytes: number;
    }
);

export interface HireSignatureUploadInput {
  file_name: string;
  content_type: "image/png";
  size_bytes: number;
}

export interface HirePdf {
  url: string;
  expires_at: string;
  kind?: "rolla_standard" | "rolla_employment";
  stage: "draft" | "client_signed" | "fully_signed" | "issued" | "signed";
}

export interface HireAddendum {
  quote: {
    quote_id: string;
    status: string;
    currency: string;
    line_items: {
      label: string;
      amount: string;
      cadence: string;
      category: string;
    }[];
    totals: {
      once_off: string;
      monthly_recurring: string;
      annual_recurring: string;
      rolla_fee_monthly: string;
    };
    addendum: Record<string, string | number | null>;
    issued_at: string | null;
    signed_at: string | null;
    withdrawn_at: string | null;
  } | null;
  client_signature: HireSignature | null;
  pdf_available: boolean;
}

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
  action_required?: "upload_signed_copy" | "acknowledge";
}

export interface OnboardingDocument {
  document_id: string;
  title: string;
  source_type: OnboardingDocumentSourceType;
  action_required: "upload_signed_copy" | "acknowledge";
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
  effective_date?: string | null;
  end_date?: string | null;
}

export interface DeductionInput {
  type: string;
  name: string;
  provider?: string | null;
  plan?: string | null;
  employee_amount?: string | null;
  employer_amount?: string | null;
  effective_date?: string | null;
  end_date?: string | null;
}

export interface TimeOffInput {
  policy_type: string;
  annual_leave_days?: number | null;
  sick_leave_days?: number | null;
  personal_leave_days?: number | null;
  maternity_leave_days?: number | null;
  paternity_leave_days?: number | null;
  parental_leave_days?: number | null;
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
  invoice_cycle?: string | null;
  payment_due_days?: number | null;
  work_submitters?: ("client" | "contractor")[];
}

export interface HireCompensation {
  amount: string | null;
  currency: string | null;
  pay_frequency: string | null;
  /** @deprecated The current API uses type for employees and contract_type for contractors. */
  rate_type?: string | null;
  type: "salary" | "hourly" | null;
  contract_type: "fixed_rate" | "pay_as_you_go" | null;
  signup_bonus: string | null;
  allowances: AllowanceInput[];
  deductions: DeductionInput[];
  t4_dental_code: number | null;
  time_off: TimeOffInput | null;
  termination_notice_days: number | null;
  probation_period_days: number | null;
  payment_terms: PaymentTermsInput | null;
}

// --- Create hire request ---
export type HireWriteStatus = "draft" | "submitted";
export type HireStatus =
  | HireWriteStatus
  | "invited"
  | "onboarding"
  | "pending_review"
  | "active"
  | "cancelled"
  | "terminated";
export type HireRequiredAction =
  | "finish_and_invite"
  | "awaiting_quote"
  | "sign_addendum"
  | "pending"
  | "review_documents"
  | "awaiting_rolla_review"
  | "activate"
  | "none";
export type HireDocumentReviewStatus = "pending" | "approved" | "rejected";

export interface HireReview {
  reviewer: "business" | "rolla";
  documents: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export interface SubmittedHireDocument {
  document_id: string;
  kind: string;
  document_key: string | null;
  onboarding_document_id: string | null;
  title: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  review_status: HireDocumentReviewStatus;
  review_note: string | null;
  reviewed_at: string | null;
  download_url: string | null;
  download_url_expires_at: string | null;
  created_at: string;
}

export interface ReviewHireDocumentsInput {
  document_ids: string[];
  decision: "approved" | "rejected";
  note?: string;
}

export interface HireImportRow {
  row: number;
  values: Record<string, string>;
  errors: Record<string, string>;
  status: "ready" | "has_error";
  ready_to_invite: boolean;
}

export interface HireImport {
  import_id: string;
  status: "review" | "committed" | "cancelled";
  file_name: string;
  counts: {
    total: number;
    ready: number;
    errors: number;
    ready_to_invite: number;
  };
  agreement: {
    type: "rolla_standard" | "upload";
    contract_name: string | null;
    special_clause: string | null;
    document: HireDocumentInput | null;
    signature: Pick<
      HireSignature,
      "signer_name" | "signer_title" | "signature_type"
    > | null;
  } | null;
  rows: HireImportRow[];
  hire_ids: string[];
  committed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CommitHireImportInput {
  agreement: {
    type: "rolla_standard" | "upload";
    contract_name?: string | null;
    special_clause?: string | null;
    document: HireDocumentInput | null;
  };
  signature: HireSignatureInput | null;
  invite: boolean;
}
export type HireImportResponse = BaseResponse<{ import: HireImport }>;
export interface HireImportInvitations {
  sent: number;
  skipped_draft: number;
  skipped_invited: number;
  failed: string[];
}
// A row the commit did not create, and why.
export interface HireImportSkippedRow {
  row: number;
  reason: string;
}
// invitations is null with invite: false and on a repeat commit.
export interface CommitHireImportResult {
  import: HireImport;
  hires: Hire[];
  invitations: HireImportInvitations | null;
  // Normally empty; absent before backend PR #182.
  skipped?: HireImportSkippedRow[];
}
export type CommitHireImportResponse = BaseResponse<CommitHireImportResult>;
export type InviteHireImportResponse = BaseResponse<{
  import: HireImport;
  hires: Hire[];
  invitations: HireImportInvitations;
}>;

export interface CreateEmployeeHireRequest {
  status?: HireWriteStatus;
  worker_type: "employee";
  employment_entity: "business" | "rolla";
  full_name: string;
  email: string;
  phone: string;
  country: string;
  nationality?: string | null;
  state_province?: string | null;
  city?: string | null;
  job_title: string;
  department?: string | null;
  department_id?: string | null;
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
    type: "salary" | "hourly";
    signup_bonus?: string | null;
    allowances?: AllowanceInput[];
    deductions?: DeductionInput[];
    t4_dental_code?: number | null;
    time_off?: TimeOffInput | null;
    termination_notice_days?: number | null;
    probation_period_days?: number | null;
  };
  onboarding_documents?: OnboardingDocumentInput[];
}

export interface CreateContractorHireRequest {
  status?: HireWriteStatus;
  worker_type: "contractor";
  full_name: string;
  email: string;
  phone: string;
  country: string;
  nationality?: string | null;
  contractor_type: "individual" | "business";
  business_name?: string | null;
  engagement_type: "fixed_term" | "ongoing" | "project_based";
  project_name?: string | null;
  expected_completion_date?: string | null;
  agreement_type: "rolla_standard" | "upload";
  contract_name?: string | null;
  special_clause?: string | null;
  coverage_option?: "full_coverage" | "limited_coverage" | null;
  working_hours_per_week?: number | null;
  working_days?: string[];
  daily_start_time?: string | null;
  daily_end_time?: string | null;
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
    contract_type: "fixed_rate" | "pay_as_you_go";
    termination_notice_days?: number | null;
    payment_terms?: PaymentTermsInput | null;
  };
  documents?: HireDocumentInput[];
  onboarding_documents?: OnboardingDocumentInput[];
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
  nationality?: string | null;
  contractor_type?: "individual" | "business";
  business_name?: string | null;
  engagement_type?: "fixed_term" | "ongoing" | "project_based";
  project_name?: string | null;
  expected_completion_date?: string | null;
  agreement_type?: "rolla_standard" | "upload";
  contract_name?: string | null;
  special_clause?: string | null;
  coverage_option?: "full_coverage" | "limited_coverage" | null;
  state_province?: string | null;
  city?: string | null;
  job_title?: string;
  department?: string | null;
  department_id?: string | null;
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
    type?: "salary" | "hourly";
    contract_type?: "fixed_rate" | "pay_as_you_go";
    /**
     * PATCH of an active fixed-rate contractor only: the day a new `amount`
     * starts (YYYY-MM-DD, default today). It reprices the open invoice cycle
     * and can't be after that cycle's end.
     */
    effective_from?: string;
    signup_bonus?: string | null;
    allowances?: AllowanceInput[];
    deductions?: DeductionInput[];
    t4_dental_code?: number | null;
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
export type UpdateHireRequest = Partial<HireDraftInput> & {
  status?: HireWriteStatus;
};

// --- Hire record (GET responses) ---
export type HireWorkerType = "employee" | "contractor";
export type HireCategory = "direct_employee" | "global_employee" | "contractor";

// Only `worker_type` is guaranteed present on every hire (see HireDraftInput).
// A draft may omit every other field, including all of `compensation`, and
// `category` is derived server-side to `null` for an incomplete draft — see
// business-hires-api.md's "Derived category" section and request field table.
// What the worker submitted during onboarding. Present on the single-hire
// GET once the worker has started onboarding; absent on roster lists.
export interface HireOnboarding {
  full_name: string | null;
  personal_email: string | null;
  phone: string | null;
  nationality: string | null;
  date_of_birth: string | null;
  address: {
    street_address: string | null;
    city: string | null;
    state_province: string | null;
    postal_code: string | null;
    country: string | null;
  } | null;
  emergency_contact: {
    first_name: string | null;
    last_name: string | null;
    relationship: string | null;
    phone: string | null;
    email: string | null;
  } | null;
  bank: {
    bank_name: string | null;
    account_name: string | null;
    institution_number: string | null;
    transit_number: string | null;
    wire_transit_number: string | null;
    routing_number: string | null;
    account_number_last4: string | null;
  } | null;
  submitted_at: string | null;
}

export interface Hire {
  hire_id: string;
  business_id: string;
  status: HireStatus;
  required_action: HireRequiredAction;
  review: HireReview;
  worker_type: HireWorkerType;
  employment_entity: "business" | "rolla" | null;
  category: HireCategory | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  nationality: string | null;
  contractor: {
    type: "individual" | "business";
    business_name: string | null;
  } | null;
  engagement: {
    type: "fixed_term" | "ongoing" | "project_based";
    project_name: string | null;
    expected_completion_date: string | null;
    notice_days: number | null;
  } | null;
  agreement: {
    type: "rolla_standard" | "rolla_employment" | "upload";
    contract_name: string | null;
    special_clause: string | null;
    document: HireDocument | null;
    pdf_available: boolean;
    client_signature?: HireSignature | null;
    contractor_signature?: HireSignature | null;
    employee_signature?: HireSignature | null;
  } | null;
  addendum?: HireAddendum | null;
  coverage_option: "full_coverage" | "limited_coverage" | null;
  state_province: string | null;
  city: string | null;
  job_title: string | null;
  department: string | null;
  department_id?: string | null;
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
  invitation: {
    sent_at: string | null;
    expires_at: string | null;
    revoked_at: string | null;
  } | null;
  invitee: {
    user_id: string;
    email: string;
    accepted_at: string | null;
    submitted_at: string | null;
  } | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  terminated_at: string | null;
  termination_reason: string | null;
  last_working_day: string | null;
  /** @deprecated Use invitation.expires_at when the board is migrated. */
  invitation_expires_at?: string | null;
  /** @deprecated Use status and required_action when the board is migrated. */
  invitation_queued_at?: string | null;
  documents: HireDocument[];
  // Roster-list responses omit this field entirely.
  onboarding_documents?: OnboardingDocument[];
  submitted_documents?: SubmittedHireDocument[];
  onboarding?: HireOnboarding | null;
  created_at: string;
  updated_at: string;
}

export type CreateHireResponse = BaseResponse<{
  hire: Hire;
  invitation_queued: boolean | null;
}>;
export type GetHireResponse = BaseResponse<{ hire: Hire }>;
export type HireReminderResponse = BaseResponse<{
  hire: Hire;
  reminder: { type: "invitation" | "nudge" };
}>;
export type SendHireInvitationResponse = BaseResponse<{
  hire: Hire;
  invitation_queued: boolean;
}>;

export interface ListHiresQuery {
  category?: HireCategory;
  status?: HireStatus;
  required_action?: HireRequiredAction;
  country?: string;
  currency?: string;
  pay_frequency?: string;
  department?: string;
  job_title?: string;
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
  invited: number;
  onboarding: number;
  pending_review: number;
  active: number;
  cancelled: number;
  terminated: number;
  required_actions: Record<HireRequiredAction, number>;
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
