import {
  billHireResource,
  contractorBillsService,
} from "@/api/services/contractor-bills.service";
import type {
  ContractorInvoice,
  VoidInvoiceResult,
} from "@/utils/lib/types/contractor-bills.types";

// Corrections to an invoice once it has left the open cycle: edit, void
// (optionally reissue) and its audit history. The rules below mirror the
// backend's, so actions it would refuse with a 409 are not offered.

export const invoiceResource = (
  hireId: string,
  invoiceId: string,
  action?: string,
) =>
  billHireResource(
    hireId,
    `invoices/${encodeURIComponent(invoiceId)}${action ? `/${action}` : ""}`,
  );

// No payout pending, processing or completed; a failed one can be redone.
const noPaymentStarted = (invoice: ContractorInvoice) =>
  !invoice.payment.status || invoice.payment.status === "failed";

export const canEditIssuedInvoice = (invoice: ContractorInvoice) =>
  invoice.status === "issued" &&
  invoice.payment_channel === "invoice" &&
  noPaymentStarted(invoice);

export const isPaidInvoice = (invoice: ContractorInvoice) =>
  invoice.status === "paid";

// Unpaid invoices can be voided outright; a paid one only with a replacement.
export const canVoidInvoice = (invoice: ContractorInvoice) =>
  isPaidInvoice(invoice) ||
  ((invoice.status === "issued" || invoice.status === "ready") &&
    noPaymentStarted(invoice));

// Only an unpaid one-off can be withdrawn; cycle invoices are voided instead.
export const canCancelInvoice = (invoice: ContractorInvoice) =>
  invoice.kind === "one_off" &&
  invoice.status === "issued" &&
  noPaymentStarted(invoice);

// Amounts are typed with thousands separators; the API takes the bare number.
export const bareAmount = (value: string) => value.replaceAll(",", "").trim();

// Totals come with 4 decimals (181.6667) but are shown and typed in cents
// (181.67), so two amounts are the same when they round to the same cent.
export const sameCents = (a: string | number, b: string | number) =>
  Math.round(Number(a) * 100) === Math.round(Number(b) * 100);

// react-hook-form rule for an invoice amount: positive, at most 2 decimals.
export function validInvoiceAmount(value: string) {
  const amount = bareAmount(value);
  return (
    (/^\d+(\.\d{1,2})?$/.test(amount) && Number(amount) > 0) ||
    "Enter a positive amount with at most two decimal places"
  );
}

export async function editIssuedInvoice(
  businessId: string,
  invoice: ContractorInvoice,
  values: { amount: string; reason: string },
) {
  const response = await contractorBillsService.patch<{
    invoice: ContractorInvoice;
  }>(
    invoiceResource(invoice.hire_id, invoice.invoice_id),
    { amount: bareAmount(values.amount), reason: values.reason.trim() },
    businessId,
  );
  return response.data.data.invoice;
}

export async function voidInvoice(
  businessId: string,
  invoice: ContractorInvoice,
  values: { reason: string; reissue: boolean; amount: string },
) {
  const amount = bareAmount(values.amount);
  const response = await contractorBillsService.post<VoidInvoiceResult>(
    invoiceResource(invoice.hire_id, invoice.invoice_id, "void"),
    {
      reason: values.reason.trim(),
      ...(values.reissue && { reissue: true, ...(amount && { amount }) }),
    },
    businessId,
  );
  return response.data.data;
}
