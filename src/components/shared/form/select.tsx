import { cn } from "@/utils/utils";
import { forwardRef } from "react";
import { ChevronDownIcon } from "@/components/shared/icons";

const SELECT_VARIANTS = {
  PRIMARY: "border border-[#DFDFEA] rounded px-[10px] py-[8px] bg-white",
  SECONDARY: "border-2 border-primary rounded-lg px-4 py-3 bg-white",
  OUTLINE: "border border-gray-300 focus:border-primary rounded-md px-3 py-2",
  LINE: "border-b-2 border-gray-300 focus:border-primary rounded-none px-0 py-2",
};

const SIZE_VARIANTS = {
  SMALL: "text-sm py-2",
  MEDIUM: "text-sm py-3",
  LARGE: "text-base py-4",
};

type Variant = keyof typeof SELECT_VARIANTS;
type Size = keyof typeof SIZE_VARIANTS;

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "size"
> {
  label?: string;
  name: string;
  options: SelectOption[];
  size?: Size;
  variant?: Variant;
  optional?: boolean;
  errorMessage?: string;
  helperText?: string;
  helperTextClassName?: string;
  labelClassName?: string;
  containerClassName?: string;
  placeholder?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      name,
      options,
      size = "SMALL",
      variant = "PRIMARY",
      disabled = false,
      optional = false,
      errorMessage,
      helperText,
      helperTextClassName,
      className = "",
      labelClassName = "",
      containerClassName = "",
      placeholder = "Select",
      ...rest
    },
    ref,
  ) => {
    const selectClasses = cn(
      "w-full outline-none transition-all duration-200 bg-white text-[#363146] placeholder:text-[#A8A3BC] placeholder:text-xs appearance-none truncate",
      SELECT_VARIANTS[variant],
      SIZE_VARIANTS[size],
      "pr-10",
      disabled && "bg-gray-50 cursor-not-allowed text-gray-500",
      className,
    );

    const labelClasses = cn(
      "block text-xs md:text-sm font-semibold text-[#363146] mb-2 capitalize",

      labelClassName,
    );

    return (
      <div className={cn("w-full", containerClassName)}>
        {label && (
          <label htmlFor={name} className={labelClasses}>
            {label}
            <span className="text-[#f04c4c]">{optional ? "" : "*"}</span>
          </label>
        )}

        <div className="relative">
          <select
            id={name}
            ref={ref}
            name={name}
            disabled={disabled}
            className={selectClasses}
            value={rest.value ?? ""}
            title={
              options.find((o) => o.value === rest.value)?.label || placeholder
            }
            {...rest}
          >
            <option value="" disabled hidden>
              {placeholder}
            </option>
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                title={option.label}
              >
                {option.label}
              </option>
            ))}
          </select>

          <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <ChevronDownIcon />
          </span>
        </div>

        {errorMessage && (
          <p className="text-[10px] md:text-xs mt-1.5 flex items-center gap-2 text-[#f04c4c]">
            {errorMessage}
          </p>
        )}

        {helperText && !errorMessage && (
          <p
            className={cn(
              "text-sm mt-1.5 flex justify-start gap-2",
              "text-[#ABB2BA]",
              helperTextClassName,
            )}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = "";

export default Select;
