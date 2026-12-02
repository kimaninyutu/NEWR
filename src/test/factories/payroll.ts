import type {
  PayrollEmployee,
  PayrollFunding,
  PayrollMetadata,
  PayrollPayment,
  PayrollQuote,
  PayrollRetryQuote,
  PayrollRun,
  PayrollRunItem,
  PayrollRunListItem,
  PayrollScheduleDetail,
  PayrollTotals,
} from "@/utils/lib/types/payroll.types";

// Shapes follow the examples under "Payroll" in Hiring_API.md.

export const WALLET_ID = "00000000-0000-4000-8000-000000000000";

/** GET payroll/metadata: the option lists the forms and filters offer. */
export function makePayrollMetadata(): PayrollMetadata {
  return {
    frequencies: [
      { key: "weekly", label: "Weekly" },
      { key: "biweekly", label: "Biweekly" },
      { key: "semimonthly", label: "Semimonthly" },
      { key: "monthly", label: "Monthly" },
    ],
    run_statuses: [
      { key: "scheduled", label: "Scheduled" },
      { key: "processing", label: "Processing" },
      { key: "processed", label: "Processed" },
      { key: "partially_failed", label: "Partially Failed" },
      { key: "completed", label: "Completed" },
      { key: "skipped", label: "Skipped" },
      { key: "cancelled", label: "Cancelled" },
    ],
    payment_statuses: [
      { key: "pending", label: "Pending" },
      { key: "processing", label: "Processing" },
      { key: "completed", label: "Completed" },
      { key: "failed", label: "Failed" },
    ],
    remittance_frequencies: [
      { key: "quarterly", label: "Quarterly" },
      { key: "monthly", label: "Monthly" },
    ],
  };
}

export function makeTotals(overrides: Partial<PayrollTotals> = {}): PayrollTotals {
  return {
    gross: "10200.0000",
    benefits: "80.0000",
    tax: "1200.0000",
    deductions: "50.0000",
    employer_contribution: "160.0000",
    net: "8870.0000",
    total_cost: "10360.0000",
    ...overrides,
  };
}

export function makePayrollEmployee(
  overrides: Partial<PayrollEmployee> = {},
): PayrollEmployee {
  return {
    hire_id: "hire_03",
    full_name: "Ada Lovelace",
    email: "ada@example.com",
    category: "global_employee",
    country: "CA",
    job_title: "Backend Engineer",
    start_date: "2026-12-01",
    compensation: {
      currency: "CAD",
      type: "salary",
      contract_type: null,
      pay_frequency: "monthly",
    },
    eligible: true,
    ineligible_reason: null,
    ...overrides,
  };
}

export function makeSchedule(
  overrides: Partial<PayrollScheduleDetail> = {},
): PayrollScheduleDetail {
  return {
    schedule_id: "sched_01",
    name: "Monthly payroll",
    frequency: "monthly",
    payment_group: "Head office",
    pay_period_start_day: null,
    tax_year: 2027,
    tax_year_range: { start: "2027-01-01", end: "2027-12-31" },
    first_period_start: "2027-01-01",
    first_pay_date: "2027-01-31",
    currency: "CAD",
    wallet: { account_id: WALLET_ID, currency: "CAD", balance: "50000.0000", status: "active" },
    status: "active",
    employee_count: 1,
    employees: [makePayrollEmployee()],
    next_run: {
      run_id: "run_02",
      period_start: "2027-02-01",
      period_end: "2027-02-28",
      pay_date: "2027-02-28",
      cut_off_date: "2027-02-24",
      cut_off_at: "2027-02-25T00:00:00.000Z",
      status: "scheduled",
      overdue: false,
      currency: "CAD",
      employee_count: 1,
      totals: makeTotals(),
    },
    ...overrides,
  };
}

export function makeRunItem(overrides: Partial<PayrollRunItem> = {}): PayrollRunItem {
  return {
    item_id: "item_01",
    employee: makePayrollEmployee(),
    status: "included",
    currency: "CAD",
    payment: null,
    totals: makeTotals(),
    lines: [
      { kind: "earning", name: "Salary", amount: "10000.0000", source: "base" },
      { kind: "benefit", name: "Alliance HMO", amount: "80.0000", source: "hire_deduction" },
      {
        kind: "employer_contribution",
        name: "Alliance HMO",
        amount: "160.0000",
        source: "hire_deduction",
      },
      {
        kind: "earning",
        name: "Commission",
        amount: "200.0000",
        source: "adjustment",
        adjustment_id: "adj_01",
      },
      {
        kind: "tax",
        name: "Income tax withheld",
        amount: "1200.0000",
        source: "adjustment",
        adjustment_id: "adj_02",
      },
    ],
    ...overrides,
  };
}

export function makeRun(overrides: Partial<PayrollRun> = {}): PayrollRun {
  const { next_run } = makeSchedule();
  return { ...next_run!, items: [makeRunItem()], funding: null, ...overrides };
}

/** A row of the pay run history: the schedule's open run, naming its schedule. */
export function makeRunListItem(overrides: Partial<PayrollRunListItem> = {}): PayrollRunListItem {
  const { next_run } = makeSchedule();
  return {
    ...next_run!,
    schedule: { schedule_id: "sched_01", name: "Monthly payroll" },
    can_reopen: false,
    ...overrides,
  };
}

/** Funding for `makeRun()`: one employee paid in the wallet currency. */
export function makeFunding(overrides: Partial<PayrollFunding> = {}): PayrollFunding {
  return {
    currency: "CAD",
    groups: [
      {
        currency: "CAD",
        people: 1,
        local_net: "8870.0000",
        payout_fees: "1.5000",
        rate: null,
        funding_amount: "8871.5000",
        fx_fee: "0.0000",
        failure_reason: null,
      },
    ],
    items: [
      { item_id: "item_01", hire_id: "hire_03", currency: "CAD", net: "8870.0000", cost: "8870.0000" },
    ],
    payout_fees: "1.5000",
    fx_fees: "0.0000",
    total_debit: "8871.5000",
    locked_at: "2027-02-20T12:19:23.208Z",
    locked_until: "2027-02-20T12:34:23.208Z",
    ...overrides,
  };
}

export function makeQuote(overrides: Partial<PayrollQuote> = {}): PayrollQuote {
  const funding = overrides.funding ?? makeFunding();
  const { next_run } = makeSchedule();
  return {
    run: next_run!,
    locked_totals: makeTotals(),
    wallet: { account_id: WALLET_ID, currency: funding.currency, balance: "50000.0000" },
    fees: funding.payout_fees,
    total_debit: funding.total_debit,
    funding,
    checks: [
      { key: "tax_details", label: "Payroll tax details are on file", passed: true, detail: null },
    ],
    ...overrides,
  };
}

/** A payout from the Payments tab: the doc's "Right after processing" row. */
export function makePayment(overrides: Partial<PayrollPayment> = {}): PayrollPayment {
  return {
    item_id: "item_01",
    run: {
      run_id: "run_01",
      schedule_id: "sched_01",
      schedule_name: "Monthly payroll",
      period_start: "2027-01-01",
      period_end: "2027-01-31",
      pay_date: "2027-01-31",
      status: "processed",
      processed_at: "2026-11-23T12:19:23.671Z",
    },
    employee: {
      hire_id: "hire_03",
      full_name: "Ada Lovelace",
      email: "ada@example.com",
      job_title: "Backend Engineer",
      department: "Engineering",
    },
    amount: "9120.0000",
    currency: "CAD",
    method: "interac",
    status: "pending",
    reference: "TXN-20261123-00001",
    failure_reason: null,
    pre_transaction_id: WALLET_ID,
    totals: makeTotals({ gross: "10400.0000", net: "9120.0000", total_cost: "10560.0000" }),
    lines: makeRunItem().lines,
    updated_at: "2026-11-23T12:19:23.776Z",
    ...overrides,
  };
}

/** A retry paid from the wallet in the payout's currency, for `makePayment()`. */
export function makeRetryQuote(overrides: Partial<PayrollRetryQuote> = {}): PayrollRetryQuote {
  return {
    payment: makePayment({ status: "failed" }),
    payout: {
      wallet: { account_id: WALLET_ID, currency: "CAD", balance: "50000.0000", status: "active" },
      amount: "9120.0000",
      fee: "1.5000",
      total: "9121.5000",
    },
    conversion: null,
    ...overrides,
  };
}
