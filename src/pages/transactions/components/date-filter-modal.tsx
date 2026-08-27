import Button from "@/components/shared/form/button";
import { useState } from "react";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const currentYear = new Date().getFullYear();
const MIN_YEARS_BACK = 15;

const buildYearOptions = (...initialYears: string[]) => {
  const oldestInitial = initialYears
    .filter(Boolean)
    .map((y) => parseInt(y, 10));
  const minYear = Math.min(currentYear - MIN_YEARS_BACK, ...oldestInitial);
  const length = currentYear - minYear + 1;
  return Array.from({ length }, (_, i) => currentYear - i);
};

interface DateFilterModalProps {
  onConfirm: (dateFrom: string, dateTo: string) => void;
  onClose: () => void;
  initialFrom?: string;
  initialTo?: string;
}

const toMonthYear = (dateStr?: string) => {
  if (!dateStr) return { month: "", year: "" };
  const [year, month] = dateStr.split("-");
  return { month: String(parseInt(month) - 1), year };
};

const Select = ({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (v: string) => void;
}) => (
  <div className="flex-1">
    <label
      htmlFor={id}
      className="block body-xs text-(--color-text-caption) mb-2">
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none border border-gray-300 rounded-lg px-3 py-2.5 body-sm text-(--color-text-body) bg-white focus:outline-none focus:border-[#3C329D] cursor-pointer">
        <option value="">Select</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-(--color-text-caption)">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </span>
    </div>
  </div>
);

export default function DateFilterModal({
  onConfirm,
  onClose,
  initialFrom,
  initialTo,
}: DateFilterModalProps) {
  const fromInit = toMonthYear(initialFrom);
  const toInit = toMonthYear(initialTo);

  const [startMonth, setStartMonth] = useState(fromInit.month);
  const [startYear, setStartYear] = useState(
    fromInit.year || String(currentYear),
  );
  const [endMonth, setEndMonth] = useState(toInit.month);
  const [endYear, setEndYear] = useState(toInit.year || String(currentYear));
  const [error, setError] = useState<string | null>(null);

  const withErrorClear =
    (setter: (v: string) => void) => (v: string) => {
      setError(null);
      setter(v);
    };

  const monthOptions = MONTHS.map((m, i) => ({ label: m, value: String(i) }));
  const yearOptions = buildYearOptions(fromInit.year, toInit.year).map(
    (y) => ({
      label: String(y),
      value: String(y),
    }),
  );

  const handleConfirm = () => {
    const hasStart = startMonth !== "" && startYear !== "";
    const hasEnd = endMonth !== "" && endYear !== "";

    if (hasStart !== hasEnd) {
      setError(
        "Select both a start and end month, or clear both to remove the date filter.",
      );
      return;
    }

    if (!hasStart && !hasEnd) {
      setError(null);
      onConfirm("", "");
      return;
    }

    const dateFrom = `${startYear}-${String(parseInt(startMonth) + 1).padStart(2, "0")}-01`;

    const endMonthNum = parseInt(endMonth) + 1;
    const dateTo = `${endYear}-${String(endMonthNum).padStart(2, "0")}-${new Date(parseInt(endYear), endMonthNum, 0).getDate()}`;

    if (dateFrom > dateTo) {
      setError("End date must be on or after the start date.");
      return;
    }

    setError(null);
    onConfirm(dateFrom, dateTo);
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}>
      <div
        className="w-full max-w-md rounded-xl bg-white shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-5 mb-5 border-b border-gray-100">
          <h2 className="h6 font-bold text-(--color-text-heading)">
            Filter by Date
          </h2>
          <button
            onClick={onClose}
            className="text-[#F04C4C] hover:opacity-70 transition-opacity">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="mb-7">
          <p className="body-sm font-semibold text-(--color-text-heading) mb-4">
            Start Date
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Select
              id="start-month"
              label="Month"
              value={startMonth}
              options={monthOptions}
              onChange={withErrorClear(setStartMonth)}
            />
            <Select
              id="start-year"
              label="Year"
              value={startYear}
              options={yearOptions}
              onChange={withErrorClear(setStartYear)}
            />
          </div>
        </div>

        <div className="mb-8">
          <p className="body-sm font-semibold text-(--color-text-heading) mb-4">
            End Date
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Select
              id="end-month"
              label="Month"
              value={endMonth}
              options={monthOptions}
              onChange={withErrorClear(setEndMonth)}
            />
            <Select
              id="end-year"
              label="Year"
              value={endYear}
              options={yearOptions}
              onChange={withErrorClear(setEndYear)}
            />
          </div>
        </div>

        {error && (
          <p className="body-xs text-[#F04C4C] mb-4" role="alert">
            {error}
          </p>
        )}

        <Button className="w-full" onClick={handleConfirm}>
          Confirm
        </Button>
      </div>
    </div>
  );
}
