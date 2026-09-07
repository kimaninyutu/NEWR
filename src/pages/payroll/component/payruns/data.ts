import type { SelectOption } from "@/components/shared/form/select";

export interface Employee {
  id: string;
  name: string;
  gross: string;
  benefits: string;
  tax: string;
  deductions: string;
  netPay: string;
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

export const payRunEmployees: Employee[] = [
  {
    id: "john-smith",
    name: "John Smith",
    gross: "$4,800",
    benefits: "$480",
    tax: "$180",
    deductions: "$120",
    netPay: "$4,020",
  },
  {
    id: "jane-doe",
    name: "Jane Doe",
    gross: "$3,200",
    benefits: "$320",
    tax: "$120",
    deductions: "$350",
    netPay: "$2,410",
  },
  {
    id: "robert-jones",
    name: "Robert Jones",
    gross: "$5,600",
    benefits: "$560",
    tax: "$160",
    deductions: "$100",
    netPay: "$4,780",
  },
  {
    id: "mary-brown",
    name: "Mary Brown",
    gross: "$3,000",
    benefits: "$300",
    tax: "$200",
    deductions: "$580",
    netPay: "$1,920",
  },
  {
    id: "michael-davis",
    name: "Michael Davis",
    gross: "$4,900",
    benefits: "$490",
    tax: "$140",
    deductions: "$210",
    netPay: "$4,060",
  },
];

export const emptyEmployee = (): Employee => ({
  id: `new-${Date.now()}`,
  name: "New Employee",
  gross: "$0",
  benefits: "$0",
  tax: "$0",
  deductions: "$0",
  netPay: "$0",
});

const toOptions = (values: string[]): SelectOption[] =>
  values.map((value) => ({ label: value, value }));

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
