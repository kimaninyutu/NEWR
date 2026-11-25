import type {
  ContractorInvoice,
  ContractorParty,
} from "@/utils/lib/types/contractor-bills.types";

export function contractorName(
  party: string | ContractorParty | null | undefined,
) {
  return typeof party === "string"
    ? party
    : party?.business_name || party?.full_name || "-";
}
export function billMoney(
  amount: string | number | null | undefined,
  currency: string | null | undefined,
) {
  if (
    amount === null ||
    amount === undefined ||
    !currency ||
    !Number.isFinite(Number(amount))
  )
    return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: 2,
  }).format(Number(amount));
}
export function billDate(value: string | null | undefined) {
  if (!value) return "-";
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime())
    ? "-"
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(date);
}
// "20 Nov 2026, 13:08"
export function billDateTime(value: string | null | undefined) {
  const date = value ? new Date(value) : undefined;
  return !date || Number.isNaN(date.getTime())
    ? "-"
    : new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
}
export const billLabel = (value: string) =>
  value
    ? value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase())
    : "-";

// Rows an invoice's contract fee takes: one per base line, or one for an
// older invoice that has a base amount but no lines.
export const baseLineCount = (
  invoice: Pick<ContractorInvoice, "base_lines" | "base_amount">,
) => invoice.base_lines.length || (Number(invoice.base_amount) > 0 ? 1 : 0);
