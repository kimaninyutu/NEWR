import { format, isValid, parseISO } from "date-fns";
import type {
  PayrollAdjustmentKind,
  PayrollEmployee,
  PayrollRunItem,
  PayrollSchedule,
  PayrollTotals,
} from "@/utils/lib/types/payroll.types";
import type { Employee, PayLineItem, PayRunSchedule, PayRunStat } from "./data";

const FREQUENCY_LABELS: Record<string, string> = {
  weekly: "Weekly",
  biweekly: "Bi-weekly",
  semimonthly: "Semi-monthly",
  monthly: "Monthly",
};

export const frequencyLabel = (frequency: string) =>
  FREQUENCY_LABELS[frequency] ?? frequency;

/** "2027-01-31" as the design shows dates: "31/01/2027". */
export const displayDate = (value: string | null | undefined) => {
  const date = value ? parseISO(value) : undefined;
  return date && isValid(date) ? format(date, "dd/MM/yyyy") : "—";
};

/** The card and summary header. An incomplete schedule has no open run yet. */
export const toScheduleSummary = (schedule: PayrollSchedule): PayRunSchedule => {
  const run = schedule.next_run;
  return {
    name: schedule.name,
    employeeCount: schedule.employee_count,
    frequency: frequencyLabel(schedule.frequency),
    paymentPeriod: run
      ? `${displayDate(run.period_start)} - ${displayDate(run.period_end)}`
      : "—",
    payDate: displayDate(run?.pay_date),
    status: schedule.status === "active" ? "Active" : "Incomplete",
  };
};

/** The next run's cost, broken down as the Pay Runs card shows it. */
export const toRunStats = (totals: PayrollTotals): PayRunStat[] => [
  { label: "Gross Earnings", amount: totals.gross },
  { label: "Benefits", amount: totals.benefits },
  { label: "Tax", amount: totals.tax },
  { label: "Deductions", amount: totals.deductions },
  { label: "Company Contribution", amount: totals.employer_contribution },
  { label: "Total Cost", amount: totals.total_cost },
];

/** How a run item's employee is named; the API may no longer return them. */
export const runItemName = ({ employee }: PayrollRunItem) =>
  employee ? (employee.full_name ?? employee.email ?? "—") : "Removed employee";

/** A schedule member before the schedule has a run to price them in. */
export const toUnpricedEmployeeRow = (
  employee: PayrollEmployee,
  currency: string,
): Employee => ({
  id: employee.hire_id,
  hireId: employee.hire_id,
  itemId: null,
  skipped: false,
  name: employee.full_name ?? employee.email ?? "—",
  gross: "0",
  benefits: "0",
  tax: "0",
  deductions: "0",
  netPay: "0",
  currency: employee.compensation?.currency ?? currency,
});

export const toEmployeeRow = (item: PayrollRunItem): Employee => ({
  id: item.employee?.hire_id ?? item.item_id,
  hireId: item.employee?.hire_id ?? null,
  itemId: item.item_id,
  skipped: item.status === "skipped",
  name: runItemName(item),
  gross: item.totals.gross,
  benefits: item.totals.benefits,
  tax: item.totals.tax,
  deductions: item.totals.deductions,
  netPay: item.totals.net,
  currency: item.currency,
});

/** An item's lines of one kind, as the pay detail sections list them. */
export const toPayLines = (
  item: Pick<PayrollRunItem, "lines" | "currency">,
  kind: PayrollAdjustmentKind,
): PayLineItem[] =>
  item.lines
    .filter((line) => line.kind === kind)
    .map((line, index) => ({
      id: line.adjustment_id ?? `${line.source}-${index}`,
      label: line.name,
      amount: line.amount,
      currency: item.currency,
      adjustmentId: line.adjustment_id,
    }));
