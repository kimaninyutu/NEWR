import type {
  PayrollEmployee,
  PayrollRun,
  PayrollRunItem,
  PayrollScheduleDetail,
  PayrollTotals,
} from "@/utils/lib/types/payroll.types";

// Shapes follow the examples under "Payroll" in Hiring_API.md.

export const WALLET_ID = "00000000-0000-4000-8000-000000000000";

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
      status: "scheduled",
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
  return { ...next_run!, items: [makeRunItem()], ...overrides };
}
