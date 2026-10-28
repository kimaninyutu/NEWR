import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "@/components/shared/icons";
import Checkbox from "@/components/shared/form/checkbox";
import { WEEKDAYS } from "@/utils/lib/form-validation/employee-company-validation";

interface WeekdaysSelectProps {
  label?: string;
  value: string[];
  onChange: (days: string[]) => void;
  optional?: boolean;
  options?: { label: string; value: string }[];
}

export const WeekdaysSelect = ({
  label = "Working Days",
  value,
  onChange,
  optional = true,
  options = WEEKDAYS,
}: WeekdaysSelectProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDay = (day: string) => {
    onChange(
      value.includes(day) ? value.filter((d) => d !== day) : [...value, day],
    );
  };

  const summary =
    value.length === 0
      ? "Select Working Days"
      : value.length === options.length
        ? "Every day"
        : options
            .filter((d) => value.includes(d.value))
            .map((d) => d.label.slice(0, 3))
            .join(", ");

  return (
    <div className="w-full" ref={containerRef}>
      {label && (
        <label className="block text-xs md:text-sm font-semibold text-[#363146] mb-2">
          {label}
          <span className="text-[#f04c4c]">{optional ? "" : "*"}</span>
        </label>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`w-full flex items-center justify-between border border-[#DFDFEA] rounded px-[10px] py-[8px] bg-white text-left text-sm transition-colors ${
            value.length === 0 ? "text-[#A8A3BC]" : "text-[#363146]"
          }`}
        >
          <span className="truncate">{summary}</span>
          <span
            className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <ChevronDownIcon />
          </span>
        </button>

        {open && (
          <div className="absolute z-20 mt-1 w-full bg-white border border-[#DFDFEA] rounded shadow-lg p-2 space-y-1">
            {options.map((day) => (
              <Checkbox
                key={day.value}
                label={day.label}
                checked={value.includes(day.value)}
                onChange={() => toggleDay(day.value)}
                className="px-2 py-1.5 w-full hover:bg-[#F7F7F9] rounded"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
