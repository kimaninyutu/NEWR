/** An optional leading $, digits with optional thousands commas, and an optional decimal part. */
const AMOUNT = /^\$?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/;

/**
 * A typed amount ("$1,250.50") as the API's money string ("1250.50"), or null
 * when it is not a number greater than zero. Input that is not plainly an
 * amount ("-200", "1e3", "1.250,50") is refused rather than reshaped into one.
 */
export const parseAmountInput = (value: string): string | null => {
  const typed = value.trim();
  if (!AMOUNT.test(typed)) return null;
  const amount = typed.replace(/[$,]/g, "");
  return Number(amount) > 0 ? amount : null;
};
