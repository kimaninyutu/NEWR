export type ReportYear = "this-year" | "last-year";

const YEAR_OPTIONS: { value: ReportYear; label: string }[] = [
  { value: "this-year", label: "This Year" },
  { value: "last-year", label: "Last Year" },
];

interface ReportFiltersProps {
  year: ReportYear;
  onYear: (year: ReportYear) => void;
  /** The year's currencies; the picker shows only when there is a choice. */
  currencies: string[];
  currency: string | undefined;
  onCurrency: (currency: string) => void;
}

const selectClass =
  "h-8 cursor-pointer rounded bg-[#EEEEF4] px-2 body-xs text-[#1D1A27] outline-none";

/** The year and currency every report chart follows. */
export const ReportFilters = ({
  year,
  onYear,
  currencies,
  currency,
  onCurrency,
}: ReportFiltersProps) => (
  <div className="flex justify-end gap-3">
    <select
      aria-label="Report year"
      value={year}
      onChange={(event) => onYear(event.target.value as ReportYear)}
      className={selectClass}>
      {YEAR_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    {currencies.length > 1 && (
      <select
        aria-label="Report currency"
        value={currency}
        onChange={(event) => onCurrency(event.target.value)}
        className={selectClass}>
        {currencies.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    )}
  </div>
);
