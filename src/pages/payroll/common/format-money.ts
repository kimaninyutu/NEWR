/**
 * Formats an amount with the currency's narrow symbol, e.g. $3,600, ₦500,000, £2,500.
 * Whole units by default; pass `fractionDigits: 2` for exact amounts.
 */
export const formatMoney = (amount: number, currency: string, fractionDigits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
