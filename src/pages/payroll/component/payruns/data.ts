import type { SelectOption } from "@/components/shared/form/select";

export interface Employee {
  id: string;
  name: string;
  gross: string;
  benefits: string;
  tax: string;
  deductions: string;
  netPay: string;
  currency: string;
}

export interface PayRunSchedule {
  name: string;
  employeeCount: number;
  frequency: string;
  paymentPeriod: string;
  payDate: string;
  status: string;
}

export interface PayRunStep {
  id: number;
  label: string;
}

export type PaySectionKey = "earnings" | "benefits" | "deductions" | "tax";

export interface PayLineItem {
  id: string;
  label: string;
  amount: string;
  currency: string;
}

export type EmployeePayBreakdown = Record<PaySectionKey, PayLineItem[]>;

export const paySectionMeta: {
  key: PaySectionKey;
  title: string;
  addLabel?: string;
}[] = [
  { key: "earnings", title: "Earnings", addLabel: "Add Earnings" },
  { key: "benefits", title: "Benefits", addLabel: "Add Benefit" },
  { key: "deductions", title: "Deductions", addLabel: "Add Deductions" },
  { key: "tax", title: "Tax" },
];

export const employeePayBreakdown: EmployeePayBreakdown = {
  earnings: [
    { id: "salary", label: "Salary", amount: "4800", currency: "CAD" },
    { id: "bonus", label: "Bonus", amount: "200", currency: "USD" },
  ],
  benefits: [
    { id: "healthcare", label: "Healthcare", amount: "40", currency: "USD" },
    { id: "pension", label: "Pension", amount: "20", currency: "USD" },
  ],
  deductions: [
    { id: "healthcare", label: "Healthcare", amount: "40", currency: "USD" },
    { id: "pension", label: "Pension", amount: "20", currency: "USD" },
  ],
  tax: [
    { id: "paye", label: "PAYE", amount: "600", currency: "USD" },
    { id: "uif", label: "UIF", amount: "290", currency: "USD" },
  ],
};

export interface PayRunStat {
  label: string;
  amount: string;
}

export type PayRunHistoryStatus =
  | "Pending"
  | "Processed"
  | "Skipped"
  | "Cancelled"
  | "Completed";

export interface PayRunHistoryRow {
  id: string;
  name: string;
  cycle: string;
  payDay: string;
  status: PayRunHistoryStatus;
}

export const payRunHistory: PayRunHistoryRow[] = [
  {
    id: "biweekly",
    name: "Bi-weekly Schedule",
    cycle: "01/03/26 - 15/03/26",
    payDay: "15/03/26",
    status: "Processed",
  },
  {
    id: "monthly",
    name: "Monthly Schedule",
    cycle: "01/03/26 - 30/03/26",
    payDay: "30/03/26",
    status: "Skipped",
  },
  {
    id: "weekly",
    name: "Weekly Schedule",
    cycle: "01/03/26 - 07/03/26",
    payDay: "07/03/26",
    status: "Cancelled",
  },
  {
    id: "quarterly",
    name: "Quarterly Schedule",
    cycle: "01/01/26 - 30/03/26",
    payDay: "30/03/26",
    status: "Completed",
  },
];

/** A row in the "Add Employee" picker. */
export interface AvailableEmployee {
  id: string;
  name: string;
  employmentType: string;
  country: string;
  currency: string;
  payType: string;
  role: string;
  startDate: string;
  /** Why this person cannot be picked (other currency, no payout method…). */
  unavailableReason?: string | null;
}

export interface WalletOption {
  id: string;
  name: string;
  currency: string;
  balance: string;
  status: string;
}

export type PayRunCalendarMark = "cycle-start" | "pay-day";

export interface PayrunReviewSummary {
  groupName: string;
  employeeCount: number;
  paymentDate: string;
  total: string;
  currency: string;
}

export const payrunReviewSummary: PayrunReviewSummary = {
  groupName: "Bi-Weekly Group",
  employeeCount: 5,
  paymentDate: "15/06/2026",
  total: "120000",
  currency: "USD",
};

const toOptions = (values: string[]): SelectOption[] =>
  values.map((value) => ({ label: value, value }));

export const adjustmentTypeOptions = toOptions([
  "Earnings",
  "Benefits",
  "Deductions",
]);

export const scheduleFrequencyOptions = toOptions([
  "Weekly",
  "Bi-weekly",
  "Monthly",
]);

export const payPeriodStartDayOptions = toOptions([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
]);

export const monthlyStartOptions = toOptions([
  "1st of each month",
  "15th of each month",
]);
