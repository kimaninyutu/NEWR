import { cn } from "@/utils/utils";
import { forwardRef, useState, type ReactNode } from "react";

const INPUT_VARIANTS = {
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

type Variant = keyof typeof INPUT_VARIANTS;
type Size = keyof typeof SIZE_VARIANTS;

export interface InputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  label?: string;
  icon?: ReactNode;
  name: string;
  size?: Size;
  variant?: Variant;
  disabled?: boolean;
  optional?: boolean;
  required?: boolean;
  placeholder?: string;
  errorMessage?: string;
  successMessage?: string;
  helperText?: string;
  helperTextClassName?: string;
  showPasswordToggle?: boolean;
  className?: string;
  iconClassName?: string;
  labelClassName?: string;
  containerClassName?: string;
  onIconClick?: () => void;
  maxLength?: number;
  minLength?: number;
  amount?: boolean;
  /** Decimal places an `amount` input accepts while typing. */
  maxDecimals?: number;
  hasError?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      icon,
      label,
      name,
      type = "text",
      size = "SMALL",
      variant = "PRIMARY",
      disabled = false,
      optional = false,
      placeholder,
      errorMessage,
      successMessage,
      helperText,
      helperTextClassName,
      showPasswordToggle = false,
      className = "",
      iconClassName = "",
      labelClassName = "",
      containerClassName = "",
      onIconClick,
      amount = false,
      maxDecimals = 2,
      onChange,
      value,
      ...rest
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [localValue, setLocalValue] = useState("");

    const inputType = type === "password" && showPassword ? "text" : type;

    const formatNumber = (val: string) => {
      // Preserve decimal point and trailing zeros while typing
      const parts = val.split(".");
      const integerPart = parts[0];
      const decimalPart = parts[1];

      const num = parseFloat(integerPart);
      const formattedInteger = isNaN(num) ? "" : num.toLocaleString("en-US");

      if (decimalPart !== undefined) {
        // Keep decimal part as-is (preserves trailing zeros and allows typing)
        return `${formattedInteger}.${decimalPart}`;
      }

      return formattedInteger;
    };

    const unformatNumber = (val: string) => {
      return val.replace(/,/g, "");
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputVal = e.target.value;
      const cleaned = unformatNumber(inputVal);

      // Allow digits, one decimal point, and up to `maxDecimals` places
      if (
        cleaned === "" ||
        new RegExp(`^\\d*\\.?\\d{0,${maxDecimals}}$`).test(cleaned)
      ) {
        const formatted = cleaned ? formatNumber(cleaned) : "";
        setLocalValue(formatted);

        if (onChange) {
          e.target.value = cleaned;
          onChange(e);
        }
      }
    };

    const inputClasses = cn(
      "w-full outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-xs ",
      INPUT_VARIANTS[variant],
      SIZE_VARIANTS[size],
      disabled && "bg-gray-50 cursor-not-allowed text-gray-500",
      type === "password" && showPasswordToggle && "pr-10",
      (errorMessage || rest.hasError) &&
        "border-[#F04C4C] focus:border-[#F04C4C]",
      className,
    );

    const labelClasses = cn(
      "block text-xs md:text-sm font-semibold text-[#363146] mb-2 capitalize",
      disabled && "text-gray-400",
      labelClassName,
    );

    const iconClasses = cn(
      "absolute top-1/2 -translate-y-1/2 text-gray-400 transition-colors",
      onIconClick && "cursor-pointer hover:text-gray-600",
      iconClassName,
    );

    if (amount && value !== undefined && value !== null) {
      const formatted = value ? formatNumber(String(value)) : "";
      if (formatted !== localValue) {
        setLocalValue(formatted);
      }
    }

    return (
      <div className={cn("w-full", containerClassName)}>
        {label && (
          <label htmlFor={name} className={labelClasses}>
            {label}
            <span className="text-[#f04c4c]">{optional ? "" : "*"}</span>
          </label>
        )}

        <div className="relative">
          <input
            id={name}
            ref={ref}
            autoComplete="off"
            name={name}
            type={amount ? "text" : inputType}
            disabled={disabled}
            placeholder={placeholder}
            className={inputClasses}
            value={amount ? localValue : value}
            onChange={amount ? handleAmountChange : onChange}
            {...rest}
          />

          {icon && (
            <span className={iconClasses} onClick={onIconClick}>
              {icon}
            </span>
          )}

          {type === "password" && showPasswordToggle && (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="#BFBFBF"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="#BFBFBF"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              )}
            </button>
          )}
        </div>

        {errorMessage && (
          <p className="text-[10px] md:text-xs mt-1.5 flex items-center gap-2 text-[#f04c4c]">
            {errorMessage}
          </p>
        )}

        {helperText && !errorMessage && (
          <p
            className={cn(
              "text-sm mt-1.5 flex justify-start gap-2 text-[#ABB2BA]",
              helperTextClassName,
            )}
          >
            {helperText}
          </p>
        )}

        {successMessage && (
          <p className="text-xs mt-1.5 flex items-center gap-2 text-green-500">
            {successMessage}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
