import type { FlagCode } from "../../../common/country-flag";

/** Mock data for the process pay run screens; replace with the pay run API. */

export interface PayLine {
  id: string;
  label: string;
  amount: number;
}

export interface PayBreakdown {
  earnings: PayLine[];
  employeeDeductions: PayLine[];
  employerContributions: PayLine[];
}

export interface PayrunEmployee extends PayBreakdown {
  id: string;
  name: string;
  country: string;
  flag: FlagCode;
  /** Currency the employee is paid in; gross, deductions and net pay use it. */
  currency: string;
  gross: number;
  deductions: number;
  netPay: number;
  costUsd: number;
  employerCostNote: string;
}

export interface FxRate {
  country: string;
  currency: string;
  people: number;
  localAmount: number;
  rate: string;
  usd: number;
}

export interface PayrunTotals {
  currency: string;
  totalEmployerCost: number;
  employeeDeductions: number;
  netPay: number;
  fxFees: number;
  fxFeeRate: string;
  subtotal: number;
  total: number;
  walletBalance: number;
}

export const payrunDetails = {
  name: "Bi-weekly staff payrun",
  period: "Nov 2 to Nov 15, 2026",
  payDate: "Fri Nov 20",
  disbursementDate: "Fri Nov 27",
  ratesLockedAt: "11:26",
  ratesLockedUntil: "13:55",
};

const standardBreakdown: PayBreakdown = {
  earnings: [{ id: "salary", label: "Salary (per period)", amount: 3692.31 }],
  employeeDeductions: [
    { id: "federal-tax", label: "Federal income tax", amount: 590.77 },
    { id: "state-tax", label: "State tax (CA)", amount: 147.69 },
    { id: "social-security", label: "Social Security", amount: 228.92 },
    { id: "medicare", label: "Medicare", amount: 53.54 },
    { id: "401k", label: "401(k) (5%)", amount: 184.62 },
  ],
  employerContributions: [
    { id: "social-security", label: "Social Security", amount: 228.92 },
    { id: "medicare", label: "Medicare", amount: 53.54 },
    { id: "state-unemployment", label: "State unemployment", amount: 36.92 },
    { id: "401k", label: "401(k) (5%)", amount: 184.62 },
  ],
};

const employerCostNote = "$6,903.00 at 1 USD = $1.3000";

export const payrunEmployees: PayrunEmployee[] = [
  {
    id: "liam-harper",
    name: "Liam Harper",
    country: "USA",
    flag: "US",
    currency: "USD",
    gross: 3600,
    deductions: 3600,
    netPay: 3600,
    costUsd: 3600,
    employerCostNote,
    ...standardBreakdown,
  },
  {
    id: "sophia-martinez",
    name: "Sophia Martinez",
    country: "Canada",
    flag: "CA",
    currency: "CAD",
    gross: 4500,
    deductions: 4500,
    netPay: 4500,
    costUsd: 3200,
    employerCostNote,
    ...standardBreakdown,
  },
  {
    id: "ethan-brooks",
    name: "Ethan Brooks",
    country: "Nigeria",
    flag: "NG",
    currency: "NGN",
    gross: 500000,
    deductions: 500000,
    netPay: 500000,
    costUsd: 600,
    employerCostNote,
    ...standardBreakdown,
  },
  {
    id: "olivia-chen",
    name: "Olivia Chen",
    country: "UK",
    flag: "GB",
    currency: "GBP",
    gross: 2500,
    deductions: 2500,
    netPay: 2500,
    costUsd: 3600,
    employerCostNote,
    ...standardBreakdown,
  },
  {
    id: "marina-caldwell",
    name: "Marina Caldwell",
    country: "France",
    flag: "FR",
    currency: "EUR",
    gross: 4900,
    deductions: 4900,
    netPay: 4900,
    costUsd: 4900,
    employerCostNote,
    ...standardBreakdown,
  },
];

export const fxRates: FxRate[] = [
  { country: "USA", currency: "USD", people: 1, localAmount: 3600, rate: "1 USD = $1", usd: 3600 },
  { country: "Canada", currency: "CAD", people: 1, localAmount: 4500, rate: "1 CAD = $0.83", usd: 3200 },
  { country: "Nigeria", currency: "NGN", people: 1, localAmount: 500000, rate: "1 NGN = $0.0006", usd: 600 },
  { country: "UK", currency: "GBP", people: 1, localAmount: 2500, rate: "1 GBP = $1.25", usd: 3600 },
  { country: "France", currency: "EUR", people: 1, localAmount: 4900, rate: "1 EUR = $1.09", usd: 4900 },
];

export const payrunTotals: PayrunTotals = {
  currency: "USD",
  totalEmployerCost: 13715.69,
  employeeDeductions: 3918.21,
  netPay: 9797.48,
  fxFees: 143.09,
  fxFeeRate: "0.5%",
  subtotal: 13715.69,
  total: 13858.78,
  walletBalance: 15578.78,
};
