import type { BillInvoice, BillWallet } from "../shared/types";

export const paymentTotal = (invoices: Pick<BillInvoice, "amount">[]) =>
  invoices.reduce(
    (cents, invoice) => cents + Math.round(invoice.amount * 100),
    0,
  ) / 100;
export const balanceAfterPayment = (balance: number, total: number) =>
  (Math.round(balance * 100) - Math.round(total * 100)) / 100;

export function paymentSelectionError(
  invoices: BillInvoice[],
  wallet: BillWallet | undefined,
) {
  if (!invoices.length) return "Select at least one invoice";
  if (invoices.some((invoice) => invoice.status === "Paid"))
    return "Paid invoices cannot be paid again";
  if (
    invoices.some(
      (invoice) => !Number.isFinite(invoice.amount) || invoice.amount <= 0,
    )
  )
    return "Invoice amounts must be greater than zero";
  if (!wallet?.active) return "Choose an active payment wallet";
  if (invoices.some((invoice) => invoice.currency !== wallet.currency))
    return `Choose a ${invoices[0].currency} wallet for these invoices`;
  if (balanceAfterPayment(wallet.balance, paymentTotal(invoices)) < 0)
    return "The selected wallet has insufficient funds";
}
