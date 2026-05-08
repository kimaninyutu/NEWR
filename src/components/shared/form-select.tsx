import { type SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "./icons";

interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
}

const FormSelect = ({ label, id, options, ...props }: FormSelectProps) => {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div>
      <label
        htmlFor={selectId}
        className="block text-sm font-semibold text-[#363146] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          {...props}
          className="w-full px-3 py-2 border border-[#E5E7EB] rounded text-sm text-[#363146] appearance-none focus:outline-none focus:border-[#3C329D] bg-white"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
          <ChevronDownIcon />
        </div>
      </div>
    </div>
  );
};

export default FormSelect;
