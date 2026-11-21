export interface ContractorParty {
  hire_id?: string;
  full_name: string;
  business_name: string | null;
  email?: string;
  job_title?: string | null;
  contract_type?: string;
}

export interface ContractorContract {
  hire_id: string;
  contract_number: string;
  contract_status: "active" | "terminated" | "expired";
  status: string;
  contractor: ContractorParty;
  contract_type: string;
  engagement_type: string;
  start_date: string;
  end_date: string | null;
  last_working_day: string | null;
  compensation: {
    amount: string;
    currency: string;
    type: string | null;
    pay_frequency: string;
    working_hours_per_week: string | null;
  };
  payment_channel: string;
  open_cycle: {
    invoice_id: string;
    period_end: string;
    due_date: string;
    total: string;
    currency: string;
  } | null;
}

export interface ContractorContractsData {
  contracts: ContractorContract[];
  counts: { active: number; expired: number; terminated: number };
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface ContractorContractsQuery {
  status?: string;
  search?: string;
  start_from?: string;
  start_to?: string;
  page?: number;
  limit?: number;
}

export interface ContractorCurrencyTotal {
  currency: string;
  amount: string;
}

export interface ContractorOverviewPayment {
  invoice_id: string;
  hire_id: string;
  number: string | null;
  contractor: string | ContractorParty | null;
  amount?: string;
  total?: string;
  currency: string;
  due_date?: string | null;
  status: string;
  paid_at: string | null;
}

export interface ContractorOverview {
  tiles: {
    payments_due: {
      count: number;
      totals: ContractorCurrencyTotal[];
      overdue: number;
      change_percentage: number | null;
    };
    pending_approvals: {
      items: number;
      contracts: number;
      new_this_month: number;
    };
    total_paid: {
      month: string;
      totals: ContractorCurrencyTotal[];
      change_percentage: number | null;
    };
  };
  upcoming_payment: ContractorOverviewPayment | null;
  recent_transactions: ContractorOverviewPayment[];
  action_needed: {
    item_id: string;
    invoice_id: string;
    hire_id: string;
    contract_number?: string;
    contractor: string | ContractorParty;
    type: string;
    title: string | null;
    description?: string | null;
    amount: string;
    currency: string;
    due_date: string | null;
  }[];
  generated_at: string;
  today: string;
}

export interface ContractorBillsResponse<T> {
  status: string;
  message: string;
  data: T;
}

export interface BillAttachment {
  file_name: string;
  content_type: string;
  size_bytes: number;
  download_url: string | null;
  download_url_expires_at?: string | null;
}
export interface BillUpload {
  file_key: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
}
export interface ContractorItem {
  item_id: string;
  invoice_id: string;
  kind: string;
  type: string;
  description: string | null;
  amount: string;
  currency: string;
  item_date: string;
  attachments: BillAttachment[];
  recurring: boolean;
  status: "pending" | "approved" | "rejected" | "removed";
  decision_note: string | null;
  removal_reason: string | null;
  created_at: string;
}
/**
 * One priced stretch of a cycle. A cycle has one line, or two when the rate
 * changed inside it; `days` of `cycle_days` is the proration.
 */
export interface InvoiceBaseLine {
  label: string;
  rate: string;
  from: string;
  to: string;
  days: number;
  cycle_days: number;
  amount: string;
}
export type ContractorInvoiceStatus =
  | "open"
  | "ready"
  | "issued"
  | "paid"
  | "settled_by_payroll"
  | "cancelled"
  | "void";
export interface ContractorInvoice {
  invoice_id: string;
  hire_id: string;
  number: string | null;
  kind: string;
  contractor: ContractorParty | null;
  period_start: string;
  period_end: string;
  due_date: string;
  currency: string;
  base_amount: string;
  base_lines: InvoiceBaseLine[];
  items_amount: string;
  total: string;
  /** A paid original's total, carried over when it is voided and reissued. */
  credited_amount: string;
  /** What is still payable: `total` less `credited_amount`. */
  balance_due: string;
  version: number;
  replaces_invoice_id: string | null;
  replaced_by_invoice_id: string | null;
  void_reason: string | null;
  voided_at: string | null;
  status: ContractorInvoiceStatus;
  display_status: string;
  payment_channel: string | null;
  pending_items: number;
  payment: {
    status: string | null;
    failure_reason: string | null;
    paid_at: string | null;
    settled_run_id: string | null;
  };
  items?: ContractorItem[];
  fee?: string;
}
export type InvoiceHistoryAction =
  | "issued"
  | "generated"
  | "prepared"
  | "edited"
  | "draft_edited"
  | "regenerated"
  | "cancelled"
  | "voided"
  | "reissued";
export interface InvoiceHistoryEvent {
  event_id: string;
  action: InvoiceHistoryAction;
  version: number;
  changes: {
    field: string;
    before: string | number | null;
    after: string | number | null;
  }[];
  reason: string | null;
  actor: { type: "business" | "system"; id: string | null; name: string };
  created_at: string;
}
export interface VoidInvoiceResult {
  invoice: ContractorInvoice;
  /** Null unless the invoice was reissued. */
  replacement: ContractorInvoice | null;
}
export interface ContractorDetail {
  hire_id: string;
  contract_number: string;
  contract_status: string;
  contractor: ContractorParty;
  payment_channel: string;
  work_submitters: { client: boolean; contractor: boolean };
  schedule: { name?: string; schedule_id?: string } | null;
  details: {
    compensation: {
      amount: string;
      currency: string;
      pay_frequency: string;
      contract_type: string;
    };
  };
  current_cycle: ContractorInvoice | null;
  history: ContractorInvoice[];
}
export interface BillPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}
export interface ContractorInvoices {
  invoices: ContractorInvoice[];
  pagination: BillPagination;
}
export interface ContractorPayment {
  invoice_id: string;
  hire_id: string;
  number: string;
  contractor: ContractorParty;
  amount: string;
  currency: string;
  method: string | null;
  method_label: string | null;
  status: string;
  invoice_status: string;
  failure_reason: string | null;
  /** Human-readable payment ID, TXN-YYYYMMDD-NNNNN. */
  reference: string | null;
  transaction_id: string | null;
  provider_reference: string | null;
  paid_at: string | null;
  initiated_at: string | null;
  due_date: string;
  /** Wallet the payment was made from; null when the payout was never created. */
  wallet: { account_id: string; currency: string } | null;
}
export interface ContractorPayments {
  payments: ContractorPayment[];
  pagination: BillPagination;
  summary: {
    month: string;
    total_paid: ContractorCurrencyTotal[];
    total_paid_change_percentage: number | null;
    pending: number;
    failed: number;
    due: { count: number; totals: ContractorCurrencyTotal[]; overdue: number };
  };
}
export interface BillPaymentQuote {
  batch_id: string;
  confirm_token: string;
  expires_at: string;
  invoices: ContractorInvoice[];
  wallet: { account_id: string; currency: string; balance: string };
  total: string;
  fees: string;
  total_debit: string;
  balance_after: string;
}
export interface BillPaymentResult {
  batch_id: string;
  paid_count: number;
  failed_count: number;
  total_debit: string;
  invoices: (ContractorInvoice & {
    outcome: { ok: boolean; reason: string | null };
  })[];
}
export interface BillMetadata {
  invoice_item_types: { key: string; label: string }[];
  currencies: { key: string; label: string }[];
  contract_statuses?: { key: string; label: string }[];
}
