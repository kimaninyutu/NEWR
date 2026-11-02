import type { ContractorParty } from "@/utils/lib/types/contractor-bills.types";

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
export const billLabel = (value: string) =>
  value
    ? value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase())
    : "-";

// Today's date as YYYY-MM-DD in the user's time zone; toISOString() is UTC
// and can be a day ahead in the evening in the Americas.
export function localDate(value = new Date()) {
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}
