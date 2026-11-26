import { format, parseISO } from "date-fns";
import type {
  PayrollPayment,
  PayrollPaymentStatus,
  PayrollPaymentsPage,
} from "@/utils/lib/types/payroll.types";

const STATUS_LABELS: Record<PayrollPaymentStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

const STATUS_COLORS: Record<PayrollPaymentStatus, string> = {
  pending: "text-[#D98634]",
  processing: "text-[#3C329D]",
  completed: "text-[#078900]",
  failed: "text-[#E34343]",
};

const METHOD_LABELS: Record<PayrollPayment["method"], string> = {
  interac: "Interac",
  ach: "ACH",
};

export const paymentStatusLabel = (status: PayrollPaymentStatus) => STATUS_LABELS[status];

export const paymentStatusColor = (status: PayrollPaymentStatus) => STATUS_COLORS[status];

export const paymentMethodLabel = (method: PayrollPayment["method"]) => METHOD_LABELS[method];

/** The payment status filter's options. */
export const PAYMENT_STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const employeeName = (payment: PayrollPayment) =>
  payment.employee.full_name ?? payment.employee.email ?? "—";

/** "November 2026", the month the summary's totals cover. */
export const summaryMonth = (month: string) => format(parseISO(`${month}-01`), "MMMM yyyy");

/**
 * This month's paid total in the currency most of it is in, then the others.
 * Null when nothing has been paid yet.
 */
export const paidTotals = (totals: PayrollPaymentsPage["summary"]["total_paid"]) => {
  const amounts = totals
    .map((total) => ({ currency: total.currency, amount: Number(total.amount) }))
    .sort((a, b) => b.amount - a.amount);
  return amounts.length ? { main: amounts[0], others: amounts.slice(1) } : null;
};
