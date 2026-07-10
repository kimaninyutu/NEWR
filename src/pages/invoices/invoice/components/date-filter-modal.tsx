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
const YEARS = Array.from({ length: 6 }, (_, i) => currentYear - 2 + i);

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
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (v: string) => void;
}) => (
  <div className="flex-1">
    <p className="text-sm text-[#514A68] mb-1">{label}</p>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none border border-[#DFDFEA] rounded px-3 py-2.5 text-sm text-[#1D1A27] bg-white focus:outline-none focus:border-[#3C329D] cursor-pointer">
        <option value="">Select</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#514A68]">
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

  const monthOptions = MONTHS.map((m, i) => ({ label: m, value: String(i) }));
  const yearOptions = YEARS.map((y) => ({
    label: String(y),
    value: String(y),
  }));

  const handleConfirm = () => {
    const dateFrom =
      startMonth !== "" && startYear
        ? `${startYear}-${String(parseInt(startMonth) + 1).padStart(2, "0")}-01`
        : "";

    // End of the selected month
    const endMonthNum = endMonth !== "" ? parseInt(endMonth) + 1 : null;
    const dateTo =
      endMonthNum && endYear
        ? `${endYear}-${String(endMonthNum).padStart(2, "0")}-${new Date(parseInt(endYear), endMonthNum, 0).getDate()}`
        : "";

    onConfirm(dateFrom, dateTo);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div
        className="bg-white rounded w-[420px] p-8"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-lg font-semibold text-[#1D1A27]">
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
              strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Start Date */}
        <div className="mb-6">
          <p className="text-sm font-medium text-[#1D1A27] mb-3">Start Date</p>
          <div className="flex gap-4">
            <Select
              label="Month"
              value={startMonth}
              options={monthOptions}
              onChange={setStartMonth}
            />
            <Select
              label="Year"
              value={startYear}
              options={yearOptions}
              onChange={setStartYear}
            />
          </div>
        </div>

        {/* End Date */}
        <div className="mb-8">
          <p className="text-sm font-medium text-[#1D1A27] mb-3">End Date</p>
          <div className="flex gap-4">
            <Select
              label="Month"
              value={endMonth}
              options={monthOptions}
              onChange={setEndMonth}
            />
            <Select
              label="Year"
              value={endYear}
              options={yearOptions}
              onChange={setEndYear}
            />
          </div>
        </div>

        <Button className="w-full" onClick={handleConfirm}>Confirm</Button>
      </div>
    </div>
  );
}
