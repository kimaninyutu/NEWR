/** Mock data for the payroll Reports tab; replace with the reports API. Amounts are millions of USD. */

export type ReportPeriod = "this-year" | "last-year";

export const reportPeriodOptions: { value: ReportPeriod; label: string }[] = [
  { value: "this-year", label: "This Year" },
  { value: "last-year", label: "Last Year" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface TrendPoint {
  month: string;
  inflow: number;
  outflow: number;
}

export interface TaxPoint {
  month: string;
  gross: number;
  tax: number;
  net: number;
}

const trendSeries = (inflow: number[], outflow: number[]): TrendPoint[] =>
  MONTHS.map((month, index) => ({ month, inflow: inflow[index], outflow: outflow[index] }));

const taxSeries = (gross: number[], tax: number[], net: number[]): TaxPoint[] =>
  MONTHS.map((month, index) => ({
    month,
    gross: gross[index],
    tax: tax[index],
    net: net[index],
  }));

export const payrollTrend: Record<ReportPeriod, TrendPoint[]> = {
  "this-year": trendSeries(
    [0.5, 3, 9, 14, 13.5, 13, 15, 19.5, 20, 18, 19.5, 21],
    [2, 4.5, 7.5, 9, 7.5, 4.5, 6, 14, 18, 16.5, 18, 20.5],
  ),
  "last-year": trendSeries(
    [1, 2.5, 6, 9, 11, 10.5, 12, 14, 15.5, 15, 16, 17.5],
    [1.5, 3, 5, 7.5, 6, 5, 6.5, 10, 13, 12.5, 14, 16],
  ),
};

export const taxBreakdown: Record<ReportPeriod, TaxPoint[]> = {
  "this-year": taxSeries(
    [15, 10, 15, 6.5, 6.5, 8.5, 10, 10, 4.5, 7.5, 15, 7.5],
    [5, 4.5, 11, 5, 4, 7, 7, 7, 8, 6, 11, 3],
    [11.5, 8.5, 7.5, 2, 5.5, 8.5, 3.5, 3.5, 2, 7.5, 7.5, 6],
  ),
  "last-year": taxSeries(
    [12, 9, 12, 6, 5.5, 7, 8.5, 8, 4, 6.5, 12, 6.5],
    [4, 4, 8.5, 4, 3.5, 5.5, 6, 5.5, 6.5, 5, 9, 2.5],
    [9, 7, 6, 2, 4.5, 7, 3, 3, 2, 6, 6.5, 5],
  ),
};

export const departmentCosts = [
  { name: "Engineering", share: 38, color: "#4636F5" },
  { name: "Marketing", share: 20, color: "#2F5BFF" },
  { name: "Finance", share: 18, color: "#93A3FA" },
  { name: "Design", share: 12, color: "#C6CFFB" },
  { name: "Socials", share: 12, color: "#E6E9FB" },
];

export interface PayrollReport {
  id: string;
  name: string;
  description: string;
}

export const payrollReports: PayrollReport[] = [
  {
    id: "register",
    name: "Payroll Register",
    description: "Every employee's gross pay, deductions and net pay per pay run.",
  },
  {
    id: "tax-filing",
    name: "Tax Filing Report",
    description: "Taxes withheld and remitted for each jurisdiction.",
  },
  {
    id: "pension",
    name: "Pension Report",
    description: "Employee and employer pension contributions.",
  },
  {
    id: "variance",
    name: "Variance Report",
    description: "Changes in payroll cost between pay runs.",
  },
];
