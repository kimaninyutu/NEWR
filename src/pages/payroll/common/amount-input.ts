/**
 * A typed amount ("$1,250.50") as the API's money string ("1250.50"), or null
 * when it is not a number greater than zero.
 */
export const parseAmountInput = (value: string): string | null => {
  const digits = value.replace(/[^\d.]/g, "");
  return Number(digits) > 0 ? digits : null;
};
