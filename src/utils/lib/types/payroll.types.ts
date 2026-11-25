// Shapes from "Payroll" in Hiring_API.md. Only the fields the app reads are typed.

export interface PayrollOption {
  key: string;
  label: string;
}

export interface PayrollMetadata {
  remittance_frequencies: PayrollOption[];
}

export type PayrollTaxCountry = "CA" | "US";

export interface PayrollTaxDetails {
  country: PayrollTaxCountry | null;
  business_number: string | null;
  reference_number: string | null;
  tax_form: string | null;
  federal_remittance_frequency: string | null;
  provincial_remittance_frequency: string | null;
}

export interface PayrollWallet {
  account_id: string;
  currency: string;
  balance: string;
  status: string;
}

export interface PayrollSettings {
  first_pay_date: string | null;
  wallet: PayrollWallet | null;
  tax_details: PayrollTaxDetails;
  /** Off today: the Authorization step is hidden and setup completes without it. */
  tax_filing_enabled: boolean;
  setup_completed: boolean;
  missing: string[];
}

export interface PayrollSettingsUpdate {
  first_pay_date?: string;
  wallet_account_id?: string;
  tax_details?: Partial<PayrollTaxDetails>;
}

export type PayrollFrequency = "weekly" | "biweekly" | "semimonthly" | "monthly";

export interface CreateScheduleRequest {
  name: string;
  frequency: PayrollFrequency;
  first_period_start: string;
  first_pay_date: string;
  wallet_account_id?: string;
}

export interface PayrollScheduleRef {
  schedule_id: string;
}
