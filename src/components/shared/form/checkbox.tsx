import { cn } from "@/utils/utils";
import React from "react";

interface CheckboxProps {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  message?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  checked,
  onChange,
  disabled = false,
  className,
  message,
}) => {
  return (
    <label
      className={cn(
        "flex items-center cursor-pointer select-none",
        disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
    >
      {message && (
        <span className="text-sm text-[#514A68] ml-2">{message}</span>
      )}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="hidden accent-transparent"
      />

      <div
        className={cn(
          "h-5 w-5 rounded border-2 flex items-center justify-center transition-colors",
          checked ? " bg-[#3C329D] text-white" : "bg-white border-[#3C329D]",
        )}
      >
        {checked && (
          <svg
            className="h-3 w-3 text-darkest"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>

      <span className="text-xs md:text-sm text-[#514A68] ml-2">{label}</span>
    </label>
  );
};

export default Checkbox;
