export interface BaseResponse<T = undefined> {
  status: "success" | "error";
  message: string;
  data: T;
}

export interface BusinessDetails {
  business_id: string;
  business_name: string;
  trading_name: string | null;
  business_type: string;
  registration_number: string;
  incorporation_country: string;
  country: string;
  incorporation_date: string;
  industry_type: string;
  business_description: string;
  source_of_funds: string;
  estimated_annual_revenue: string;
  expected_monthly_payments: number;
  account_purpose: string;
  email: string;
  phone: string;
  phone_country_code?: string | null;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  tin_label?: string | null;
  tin_value?: string | null;
  kyc_status: "pending" | "approved" | "failed";
  kyc_started_at: string;
  kyc_completed_at: string | null;
  blaaiz_customer_id: string | null;
  blaaiz_kyc_status: "PENDING" | "PROCESSING" | "VERIFIED" | "REJECTED" | null;
  blaaiz_admin_comments: string | null;
  industry_code: string | null;
  source_of_funds_description: string | null;
  account_purpose_other: string | null;
  website: string | null;
  operating_street: string | null;
  operating_city: string | null;
  operating_state: string | null;
  operating_zip_code: string | null;
  operating_country: string | null;
  high_risk_activities: string[] | null;
  high_risk_activities_explanation: string | null;
  operates_in_prohibited_countries: boolean | null;
  conducts_money_services: boolean | null;
  money_services_description: string | null;
  money_services_through_platform: boolean | null;
  has_material_intermediary_ownership: boolean | null;
  ownership_attested_at: string | null;
  created_at: string;
}

export type SubmitBusinessResponse = BaseResponse<{
  business: BusinessDetails;
}>;

export type UpdateOwnerResponse = BaseResponse<{
  owner: OnboardingOwner;
}>;

export type PresignedUrlResponse = BaseResponse<{
  file_id?: string;
  file_key?: string;
  url: string;
  headers?: Record<string, string>;
}>;

export type RegisterFilesResponse = BaseResponse<undefined>;

export type RegisterDocumentResponse = BaseResponse<{
  document_id: string;
}>;

// Didit's hosted verification, where documents, owners and their identity checks are collected.
export type SubmitReviewResponse = BaseResponse<{
  session_url: string;
}>;

interface DocumentFiles {
  id_document_front_url: string | null;
  id_document_back_url: string | null;
  proof_of_address_url: string | null;
}

export interface OnboardingOwner {
  owner_id: string;
  business_id: string;
  blaaiz_owner_id: string | null;
  id_document_front_file_id: string | null;
  id_document_back_file_id: string | null;
  proof_of_address_file_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  phone_country_code?: string | null;
  dob: string;
  nationality: string;
  ownership_percentage: number;
  is_beneficial_owner: boolean;
  is_signer: boolean;
  has_control: boolean;
  title: string | null;
  is_director: boolean | null;
  id_document_type: string;
  id_document_number: string | null;
  id_expiry_date: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  country: string | null;
  created_at: string;
  documents: DocumentFiles | null;
}

export interface OnboardingDocument {
  document_id: string;
  business_id: string;
  file_id: string;
  blaaiz_file_id: string | null;
  type: string;
  name: string;
  description: string | null;
  created_at: string;
}

export type OnboardingStep = "business" | "verify" | "submitted" | "approved" | "failed";

export interface OnboardingKyb {
  status: "not_started" | "action_required" | "under_review" | "approved" | "rejected";
  // Set only while the business still has something to do in Didit's flow.
  session_url: string | null;
  // Didit is waiting on owners to finish the identity checks it emailed them.
  awaiting_key_people: boolean;
}

export interface OnboardingProgressData {
  current_step: OnboardingStep;
  business: BusinessDetails | null;
  kyb: OnboardingKyb | null;
  owners: OnboardingOwner[];
  documents: OnboardingDocument[];
}

export type OnboardingProgressResponse = BaseResponse<OnboardingProgressData>;

export interface OnboardingMetadataItem {
  key: string;
  label: string;
}

export interface OnboardingMetadataData {
  source_of_funds: OnboardingMetadataItem[];
  business_type: OnboardingMetadataItem[];
  estimated_annual_revenue: OnboardingMetadataItem[];
  account_purpose: OnboardingMetadataItem[];
  id_document_type: OnboardingMetadataItem[];
  kyb_document_type: OnboardingMetadataItem[];
  industries: OnboardingMetadataItem[];
  high_risk_activities: OnboardingMetadataItem[];
}

export type OnboardingMetadataResponse = BaseResponse<OnboardingMetadataData>;
