export interface DashboardMoneyBreakdown {
  currency: string;
  amount: string;
  usd_amount: string;
  rate_to_usd: string;
}

export interface DashboardMoneyTotal {
  currency: string;
  amount: string;
  by_currency: DashboardMoneyBreakdown[];
}

export interface DashboardTotalBalance extends DashboardMoneyTotal {
  /** TODO(backend): return this to restore the "vs last month" line. */
  change_percentage?: number | null;
}

export interface DashboardMonthlyRevenue extends DashboardMoneyTotal {
  period: string;
  previous_period_amount: string;
  change_percentage: number | null;
}

export interface DashboardOutstandingInvoices extends DashboardMoneyTotal {
  invoice_count: number;
  overdue_count: number;
  /** TODO(backend): return this to restore the "vs last month" line. */
  change_percentage?: number | null;
}

/** "Dashboard: next pay run" in Hiring_API.md. Amounts are in the run's currency. */
export interface DashboardNextPayrollRun {
  run_id: string;
  schedule_id: string;
  schedule_name: string;
  period_start: string;
  period_end: string;
  pay_date: string;
  employee_count: number;
  currency: string;
  total_cost: string;
  net: string;
}

export interface DashboardSummary {
  total_balance: DashboardTotalBalance;
  monthly_revenue: DashboardMonthlyRevenue;
  outstanding_invoices: DashboardOutstandingInvoices;
  /** The soonest upcoming pay run; null when there is none. */
  next_payroll_run?: DashboardNextPayrollRun | null;
}

export interface DashboardCashFlowBucket {
  key: string;
  label: string;
  inflow: DashboardMoneyTotal;
  outflow: DashboardMoneyTotal;
}

export interface DashboardCashFlow {
  period: string;
  period_label: string;
  granularity: "day" | "month" | string;
  start_date: string;
  end_date: string;
  series: DashboardCashFlowBucket[];
}

export interface DashboardCurrencyAllocation {
  currency: string;
  balance: string;
  usd_amount: string;
  rate_to_usd: string;
  percentage: number;
}

export interface DashboardTransactionWallet {
  account_id: string;
  currency: string;
  account_number: string | null;
  bank_name: string | null;
}

export interface DashboardTransaction {
  transaction_id: string;
  type: string;
  amount: string;
  total_fees: string;
  net_amount: string;
  currency: string;
  status: string;
  description: string | null;
  swap_id: string | null;
  payout_type: string | null;
  payout_method: string | null;
  recipient: string | null;
  wallet: DashboardTransactionWallet | null;
  created_at: string;
  /** TODO(backend): required to render a swap as "USD → NGN". */
  source_currency?: string | null;
  /** TODO(backend): required to render a swap as "USD → NGN". */
  destination_currency?: string | null;
}

export interface DashboardMonthlyStats {
  period: string;
  deposits: DashboardMoneyTotal;
  withdrawals: DashboardMoneyTotal;
  exchanges: DashboardMoneyTotal;
}

export interface DashboardOverview {
  summary: DashboardSummary;
  cash_flow: DashboardCashFlow;
  currency_allocation: DashboardCurrencyAllocation[];
  recent_transactions: DashboardTransaction[];
  monthly_stats: DashboardMonthlyStats;
}

export interface DashboardCashFlowPeriod {
  label: string;
  value: string;
  granularity: "day" | "month" | string;
}

export interface DashboardMetadata {
  cash_flow_periods: DashboardCashFlowPeriod[];
  default_cash_flow_period: string;
}

