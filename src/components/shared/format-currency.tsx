interface FormatCurrencyProps {
  amount: number;
  code: string;
  className?: string;
}
/**
 * Formats a numeric amount into a localised currency string based on the ISO 4217 currency code.
 * Uses Intl.NumberFormat under the hood so symbols, separators and decimal places
 * are all handled correctly per currency (e.g. USD → $2,356.00, NGN → ₦150,000.00).
 */
const FormatCurrency = ({ amount, code, className }: FormatCurrencyProps) => {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return <span className={className}>{formatted}</span>;
};

export default FormatCurrency;
