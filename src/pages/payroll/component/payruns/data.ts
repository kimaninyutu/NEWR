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

export const payRunSteps: PayRunStep[] = [
  { id: 1, label: "Earnings & Deductions" },
  { id: 2, label: "Payment Wallet" },
  { id: 3, label: "Review and Complete" },
];

export const payRunSchedule: PayRunSchedule = {
  name: "Bi-Weekly Schedule",
  employeeCount: 5,
  frequency: "Bi-weekly",
  paymentPeriod: "1/03/2026 - 15/03/2026",
  payDate: "15/03/2026",
  status: "Active",
};

export const monthlyPayRunSchedule: PayRunSchedule = {
  name: "Monthly Schedule",
  employeeCount: 49,
  frequency: "Monthly",
  paymentPeriod: "1/03/2026 - 30/03/2026",
  payDate: "30/03/2026",
  status: "Active",
};

export interface PayRunStat {
  label: string;
  amount: string;
}

export const activePayRunStats: PayRunStat[] = [
  { label: "Gross Earnings", amount: "120000" },
  { label: "Benefits", amount: "726" },
  { label: "Tax", amount: "983" },
  { label: "Deductions", amount: "7628" },
  { label: "Company Contribution", amount: "2837" },
  { label: "Total Cost", amount: "125093" },
];

export type PayRunHistoryStatus =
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

export const payRunEmployees: Employee[] = [
  {
    id: "john-smith",
    name: "John Smith",
    gross: "4800",
    benefits: "480",
    tax: "180",
    deductions: "120",
    netPay: "4020",
    currency: "USD",
  },
  {
    id: "jane-doe",
    name: "Jane Doe",
    gross: "3200",
    benefits: "320",
    tax: "120",
    deductions: "350",
    netPay: "2410",
    currency: "USD",
  },
  {
    id: "robert-jones",
    name: "Robert Jones",
    gross: "5600",
    benefits: "560",
    tax: "160",
    deductions: "100",
    netPay: "4780",
    currency: "USD",
  },
  {
    id: "mary-brown",
    name: "Mary Brown",
    gross: "3000",
    benefits: "300",
    tax: "200",
    deductions: "580",
    netPay: "1920",
    currency: "USD",
  },
  {
    id: "michael-davis",
    name: "Michael Davis",
    gross: "4900",
    benefits: "490",
    tax: "140",
    deductions: "210",
    netPay: "4060",
    currency: "USD",
  },
];

export const emptyEmployee = (): Employee => ({
  id: `new-${Date.now()}`,
  name: "New Employee",
  gross: "0",
  benefits: "0",
  tax: "0",
  deductions: "0",
  netPay: "0",
  currency: "USD",
});

/** Directory of people that can be added to a pay run (stands in for the backend). */
export interface AvailableEmployee {
  id: string;
  name: string;
  employmentType: string;
  country: string;
  startDate: string;
}

export const availableEmployees: AvailableEmployee[] = [
  {
    id: "john-smith",
    name: "John Smith",
    employmentType: "Direct Employee",
    country: "United States",
    startDate: "20/04/2026",
  },
  {
    id: "jane-doe",
    name: "Jane Doe",
    employmentType: "Contractor",
    country: "Canada",
    startDate: "25/04/2026",
  },
  {
    id: "robert-jones",
    name: "Robert Jones",
    employmentType: "Global Employee",
    country: "Mexico",
    startDate: "01/05/2026",
  },
  {
    id: "mary-brown",
    name: "Mary Brown",
    employmentType: "Contractor",
    country: "France",
    startDate: "15/05/2026",
  },
  {
    id: "michael-davis",
    name: "Michael Davis",
    employmentType: "Direct Employee",
    country: "Germany",
    startDate: "31/05/2026",
  },
  {
    id: "amara-okafor",
    name: "Amara Okafor",
    employmentType: "Global Employee",
    country: "Nigeria",
    startDate: "05/05/2026",
  },
  {
    id: "liam-chen",
    name: "Liam Chen",
    employmentType: "Contractor",
    country: "Singapore",
    startDate: "10/05/2026",
  },
  {
    id: "sofia-rossi",
    name: "Sofia Rossi",
    employmentType: "Direct Employee",
    country: "Italy",
    startDate: "12/05/2026",
  },
];

export const employeeFromAvailable = (
  candidate: AvailableEmployee,
): Employee => ({
  id: candidate.id,
  name: candidate.name,
  gross: "0",
  benefits: "0",
  tax: "0",
  deductions: "0",
  netPay: "0",
  currency: "USD",
});

export interface WalletOption {
  id: string;
  name: string;
  currency: string;
  balance: string;
  status: string;
}

export const payrunWallets: WalletOption[] = [
  {
    id: "cad",
    name: "Canadian Dollars (CAD)",
    currency: "CAD",
    balance: "23000",
    status: "Active",
  },
  {
    id: "gbp",
    name: "British Pounds (GBP)",
    currency: "GBP",
    balance: "20",
    status: "Active",
  },
  {
    id: "usd",
    name: "United States Dollar (USD)",
    currency: "USD",
    balance: "256356",
    status: "Active",
  },
  {
    id: "ngn",
    name: "Nigerian Naira (NGN)",
    currency: "NGN",
    balance: "400",
    status: "Active",
  },
];

export interface PayrunBreakdown {
  currency: string;
  grossEarnings: string;
  benefits: string;
  tax: string;
  deductions: string;
  netPay: string;
}

export const payrunBreakdown: PayrunBreakdown = {
  currency: "USD",
  grossEarnings: "120000",
  benefits: "2890",
  tax: "73637",
  deductions: "3672",
  netPay: "113640",
};

export interface ContributionRow {
  id: string;
  description: string;
  employee: string;
  company: string;
  currency: string;
}

export const contributionRows: ContributionRow[] = [
  {
    id: "healthcare",
    description: "Healthcare",
    employee: "40",
    company: "40",
    currency: "USD",
  },
  {
    id: "pension",
    description: "Pension",
    employee: "20",
    company: "20",
    currency: "USD",
  },
];

export type PayRunCalendarMark = "cycle-start" | "pay-day";

export interface PayRunCalendarMonth {
  year: number;
  /** 0-indexed month (0 = January). */
  month: number;
  marks: Record<number, PayRunCalendarMark>;
}

export const payRunCalendarMonth: PayRunCalendarMonth = {
  year: 2026,
  month: 0,
  marks: {
    1: "cycle-start",
    13: "pay-day",
    15: "cycle-start",
    26: "pay-day",
  },
};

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

export const paymentGroupOptions = toOptions([
  "Bi-weekly",
  "Monthly",
  "Contractors",
]);

export const payPeriodStartDayOptions = toOptions([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
]);

export const taxYearOptions = toOptions(["2026", "2025", "2024"]);

export const taxYearRangeOptions = toOptions([
  "1/03/2026 - 1/03/2027",
  "1/03/2025 - 1/03/2026",
]);

export const firstPayRunPeriodOptions = toOptions([
  "1/03/2026 - 15/03/2026",
  "16/03/2026 - 31/03/2026",
]);
