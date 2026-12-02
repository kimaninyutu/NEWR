const LOCALE = "en-CA";

/**
 * Every currency gets its narrow symbol (₦, £, €) except other dollars: only
 * CAD is a bare "$", so USD reads "US$" and CAD and USD are never confused.
 */
const currencyDisplay = (currency: string) => {
  const narrow = new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(0)
    .find((part) => part.type === "currency")?.value;
  return narrow === "$" && currency !== "CAD" ? "symbol" : "narrowSymbol";
};

/**
 * Formats an amount with its currency's symbol, e.g. $3,600 (CAD), US$3,600, ₦500,000, £2,500.
 * Whole units by default; pass `fractionDigits: 2` for exact amounts.
 */
export const formatMoney = (amount: number, currency: string, fractionDigits = 0) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    currencyDisplay: currencyDisplay(currency),
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
