// Shapes from "Payroll" in Hiring_API.md. Only the fields the app reads are typed.

export interface PayrollOption {
  key: string;
  label: string;
}

export interface PayrollMetadata {
  /** Pay frequencies a schedule can have; `key` is a PayrollFrequency. */
  frequencies: PayrollOption[];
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

export interface PayrollTotals {
  gross: string;
  benefits: string;
  tax: string;
  deductions: string;
  employer_contribution: string;
  net: string;
  total_cost: string;
}

export type PayrollRunStatus =
  | "scheduled"
  | "processing"
  | "processed"
  | "partially_failed"
  | "completed"
  | "skipped"
  | "cancelled";

/** A schedule's open run as the schedule endpoints embed it. */
export interface PayrollRunSummary {
  run_id: string;
  period_start: string;
  period_end: string;
  pay_date: string;
  /** Last day to confirm so a bank transfer lands on time; a cancelled run reopens until then. */
  cut_off_date: string;
  /** The moment that day's cut-off passes. */
  cut_off_at: string;
  status: PayrollRunStatus;
  /** A scheduled run whose pay date has passed. */
  overdue: boolean;
  currency: string;
  employee_count: number;
  totals: PayrollTotals;
}

/** GET runs: the history, each run naming its schedule. */
export interface PayrollRunListItem extends PayrollRunSummary {
  schedule: { schedule_id: string; name: string };
}

/** A hire as the schedule and run endpoints show them. */
export interface PayrollEmployee {
  hire_id: string;
  full_name: string | null;
  email: string | null;
  category: string | null;
  country: string | null;
  job_title: string | null;
  start_date: string | null;
  compensation: {
    currency: string | null;
    type: "salary" | "hourly" | null;
    contract_type: "fixed_rate" | "pay_as_you_go" | null;
    pay_frequency: string | null;
  } | null;
  eligible: boolean;
  ineligible_reason: string | null;
}

export interface PayrollSchedule {
  schedule_id: string;
  name: string;
  frequency: PayrollFrequency;
  payment_group: string | null;
  pay_period_start_day: string | null;
  tax_year: number;
  tax_year_range: { start: string; end: string };
  first_period_start: string;
  first_pay_date: string;
  currency: string | null;
  wallet: PayrollWallet | null;
  /** `incomplete` until it has a wallet and an employee; `next_run` is null until then. */
  status: "active" | "incomplete";
  employee_count: number;
  next_run: PayrollRunSummary | null;
}

/** GET /schedules/{id} adds the team. */
export interface PayrollScheduleDetail extends PayrollSchedule {
  employees: PayrollEmployee[];
}

export type UpdateScheduleRequest = Partial<
  Omit<CreateScheduleRequest, "wallet_account_id">
> & {
  wallet_account_id?: string;
  payment_group?: string | null;
  pay_period_start_day?: string;
  tax_year?: number;
};

/** The kinds a business can add as an adjustment; tax lines are entered this way. */
export type PayrollAdjustmentKind = "earning" | "benefit" | "deduction" | "tax";

export interface PayrollLine {
  kind: PayrollAdjustmentKind | "employer_contribution";
  name: string;
  amount: string;
  source: "base" | "allowance" | "hire_deduction" | "adjustment";
  /** Only on `source: "adjustment"` lines. */
  adjustment_id?: string;
}

export interface CreateAdjustmentRequest {
  schedule_id: string;
  hire_id: string;
  kind: PayrollAdjustmentKind;
  name: string;
  /** Per pay period, > 0. */
  amount: string;
  /** Applies only to the next processed run; otherwise it recurs until deleted. */
  one_time: boolean;
}

export type PayrollPaymentStatus = "pending" | "processing" | "completed" | "failed";

/** An employee's payout on a processed run. */
export interface PayrollItemPayment {
  status: PayrollPaymentStatus;
  /** Why a `failed` payout was not made; it can be retried from Payments. */
  failure_reason: string | null;
}

export interface PayrollRunItem {
  item_id: string;
  employee: PayrollEmployee;
  status: "included" | "skipped";
  currency: string;
  totals: PayrollTotals;
  lines: PayrollLine[];
  /** Null until the run is processed, and for a skipped employee. */
  payment: PayrollItemPayment | null;
}

export interface PayrollRun extends PayrollRunSummary {
  items: PayrollRunItem[];
  /** What was debited; null until the run is processed. */
  funding: PayrollFunding | null;
}

/** One pay currency in a quote: who is paid in it and what it costs the wallet. */
export interface PayrollFundingGroup {
  currency: string;
  people: number;
  local_net: string;
  payout_fees: string;
  /** 1 wallet unit = `rate` local units; null when paid in the wallet currency. */
  rate: string | null;
  funding_amount: string;
  fx_fee: string;
  failure_reason: string | null;
}

/** An included employee's net pay and its cost in the wallet currency. */
export interface PayrollFundingItem {
  item_id: string;
  hire_id: string;
  currency: string;
  net: string;
  cost: string;
}

export interface PayrollFunding {
  /** The funding wallet's currency. */
  currency: string;
  groups: PayrollFundingGroup[];
  items: PayrollFundingItem[];
  payout_fees: string;
  fx_fees: string;
  total_debit: string;
  locked_at: string;
  locked_until: string;
}

/** A pre-submit check. A failed one warns; it does not block processing. */
export interface PayrollCheck {
  key: string;
  label: string;
  passed: boolean;
  detail: string | null;
}

/** POST runs/{id}/quote: the run priced with rates locked for 15 minutes. */
export interface PayrollQuote {
  run: PayrollRunSummary;
  /** The run's totals in the wallet currency at the locked rates; `run.totals` is at the live rate. */
  locked_totals: PayrollTotals;
  wallet: { account_id: string; currency: string; balance: string };
  fees: string;
  total_debit: string;
  funding: PayrollFunding;
  checks: PayrollCheck[];
}

/** POST runs/{id}/process: the quote plus the token the emailed code confirms. */
export interface PayrollProcessStart extends PayrollQuote {
  confirm_token: string;
  expires_at: string;
}

/** A run after the code is confirmed; `funding` records what was debited. */
export interface PayrollProcessedRun extends PayrollRun {
  funding: PayrollFunding;
}

export interface PayrollCalendarPeriod {
  period_start: string;
  period_end: string;
  pay_date: string;
}

/** One currency's payroll in one month of GET reports/summary. */
export interface PayrollReportMonth extends PayrollTotals {
  /** "2027-02" */
  month: string;
  currency: string;
  runs: number;
}

export interface PayrollReportsSummary {
  year: number;
  currencies: string[];
  months: PayrollReportMonth[];
}
