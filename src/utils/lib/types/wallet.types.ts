//  Capabilities
export interface CapabilityLookup {
  endpoint: string;
  by: string;
  requires?: string[];
  populates: string[];
}

export interface CapabilityField {
  name: string;
  type: string;
  required: boolean;
  label: string;
  readonly?: boolean;
  max_length?: number;
  pattern?: string;
  validation_message?: string;
  placeholder?: string;
  options?: string[];
  pair?: {
    name: string;
    label: string;
    currency: string;
  };
}

export interface WalletCapability {
  enabled: boolean;
  label: string;
  payout_type: "external" | "internal";
  transfer_method: string;
  show_breakdown: boolean;
  lookup?: CapabilityLookup;
  fields: CapabilityField[];
}

export interface WalletCapabilities {
  external_transfer?: WalletCapability;
  wallet_transfer?: WalletCapability;
  other_wallet_transfer?: WalletCapability;
  [key: string]: WalletCapability | undefined;
}

//  Limits

export interface TransactionLimits {
  min_transaction_amount: string;
  max_transaction_amount: string;
  daily_limit: string;
  weekly_limit: string;
  monthly_limit: string;
  daily_used: string;
  weekly_used: string;
  monthly_used: string;
  daily_remaining: string;
  weekly_remaining: string;
  monthly_remaining: string;
  deposit_daily_limit?: string;
  deposit_weekly_limit?: string;
  deposit_monthly_limit?: string;
  deposit_daily_used?: string;
  deposit_weekly_used?: string;
  deposit_monthly_used?: string;
  deposit_daily_remaining?: string;
  deposit_weekly_remaining?: string;
  deposit_monthly_remaining?: string;
}

//  Wallet

export type BusinessInteracEmailStatus =
  | "pending_verification"
  | "processing"
  | "approved"
  | "rejected";

export interface WalletRoutingDetails {
  payment_rails?: string[] | string | null;
  destination_chain?: string | null;
  bank_routing_number?: string | null;
  destination_currency?: string | null;
  bank_beneficiary_address?: string | null;
}

export interface WalletData {
  account_id: string;
  currency: string;
  balance: string;
  ledger_balance: string;
  status: "pending" | "active" | "inactive" | "suspended";
  account_number?: string | null;
  interac_email?: string | null;
  interac_email_status?: BusinessInteracEmailStatus | null;
  interac_email_rejection_reason?: string | null;
  iban?: string | null;
  account_name?: string | null;
  bank_name?: string | null;
  bank_code?: string | null;
  sort_code?: string | null;
  routing_details?: string | WalletRoutingDetails | null;
  bank_address?: string | null;
  provider?: string | null;
  capabilities?: WalletCapabilities | null;
  notes?: string[];
  limits?: TransactionLimits;
}

export interface WalletPendingData {
  wallet: {
    account_id: string;
    currency: string;
    status: string;
    provider: string;
    capabilities: null;
  };
  verification: WalletVerificationData; // reuse the type from directive 1
}

//  Stats

export interface WalletStats {
  total_transactions: number;
  pending: number;
  completed: number;
  failed: number;
  period: string;
  period_label?: string;
  period_options: { label: string; value: string }[];
}

export interface CurrencyVerification {
  status: string;
  can_open: boolean;
  wallet_status: "not_created" | "pending" | "active" | "frozen" | "rejected";
  requirements: string[];
}

export type WalletVerificationActionType =
  | "none"
  | "wait"
  | "open_hosted_verification"
  | "complete_profile"
  | "accept_terms"
  | "contact_support"
  | "unavailable";

export interface WalletVerificationAction {
  type: WalletVerificationActionType | string;
  verification_url: string | null;
  terms_url: string | null;
  /** Provider-neutral field keys, e.g. `business.industry_code` or `owner:<id>.title`. */
  required_fields: string[];
}

export interface WalletVerificationData {
  advanced_kyb_status: string;
  advanced_kyb_completed: boolean;
  tos_status: string;
  customer_status: string;
  can_manage: boolean;
  currencies: {
    USD?: CurrencyVerification;
    EUR?: CurrencyVerification;
    GBP?: CurrencyVerification;
  };
  action: WalletVerificationAction;
  last_synced_at: string;
}
