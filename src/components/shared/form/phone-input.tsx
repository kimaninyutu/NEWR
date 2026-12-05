/* eslint-disable @typescript-eslint/no-explicit-any */
import { cn } from "@/utils/utils";
import { forwardRef, useState, useMemo } from "react";
import { Country } from "country-state-city";

// Inline Chevron icon since we need a smaller one specifically or use the imported one.
// Let's use a simple SVG for the small caret.
const CaretDown = () => (
  <svg
    width="10"
    height="6"
    viewBox="0 0 10 6"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M1 1L5 5L9 1"
      stroke="#363146"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const WRAPPER_VARIANTS = {
  PRIMARY: "border border-[#DFDFEA] rounded bg-white",
  SECONDARY: "border-2 border-primary rounded-lg bg-white",
  OUTLINE:
    "border border-gray-300 focus-within:border-primary rounded-md bg-white",
  LINE: "border-b-2 border-gray-300 focus-within:border-primary rounded-none bg-white",
};

const SIZE_VARIANTS = {
  SMALL: "h-[38px]", // py-[8px] roughly translates to 38px total height
  MEDIUM: "h-[46px]",
  LARGE: "h-[54px]",
};

type Variant = keyof typeof WRAPPER_VARIANTS;
type Size = keyof typeof SIZE_VARIANTS;

export interface PhoneInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "onChange" | "value"
> {
  label?: string;
  name: string;
  value?: string;
  onChange?: (...event: any[]) => void;
  size?: Size;
  variant?: Variant;
  disabled?: boolean;
  optional?: boolean;
  errorMessage?: string;
  helperText?: string;
  helperTextClassName?: string;
  className?: string;
  labelClassName?: string;
  containerClassName?: string;
  defaultCountry?: string; // isoCode, e.g. "NG"
  allowedCountries?: string[];
}

const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      label,
      name,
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
      defaultCountry = "",
      allowedCountries,
      value,
      onChange,
      ...rest
    },
    ref,
  ) => {
    const countries = useMemo(
      () =>
        Country.getAllCountries().filter(
          (country) =>
            !allowedCountries || allowedCountries.includes(country.isoCode),
        ),
      [allowedCountries],
    );

    // A prefilled number (e.g. a draft or an imported row) picks its own
    // country from the calling code; otherwise fall back to defaultCountry.
    const [selectedCountryCode, setSelectedCountryCode] = useState(() => {
      const valStr = value ? String(value) : "";
      const preferred = countries.find((c) => c.isoCode === defaultCountry);
      if (!valStr || valStr.startsWith(`+${preferred?.phonecode ?? "-"}`))
        return defaultCountry;
      const match = [...countries]
        .sort((a, b) => b.phonecode.length - a.phonecode.length)
        .find((c) => valStr.startsWith(`+${c.phonecode}`));
      return match?.isoCode ?? defaultCountry;
    });
    const [prevDefaultCountry, setPrevDefaultCountry] =
      useState(defaultCountry);
    const [prevValue, setPrevValue] = useState(value);

    let currentSelectedCountry = countries.find(
      (c) => c.isoCode === selectedCountryCode,
    );

    if (defaultCountry !== prevDefaultCountry) {
      setPrevDefaultCountry(defaultCountry);
      setSelectedCountryCode(defaultCountry);
      setPrevValue(value);
      currentSelectedCountry = countries.find(
        (c) => c.isoCode === defaultCountry,
      );
    }

    // Follows React docs: "Adjusting state when a prop changes"
    // Updates state during render so React skips the extra layout/paint pass.
    else if (value !== prevValue) {
      setPrevValue(value);
      if (value) {
        const valStr = String(value);
        if (
          !currentSelectedCountry ||
          !valStr.startsWith(`+${currentSelectedCountry.phonecode}`)
        ) {
          const sortedCountries = [...countries].sort(
            (a, b) => b.phonecode.length - a.phonecode.length,
          );
          const match = sortedCountries.find((c) =>
            valStr.startsWith(`+${c.phonecode}`),
          );
          if (match && match.isoCode !== selectedCountryCode) {
            setSelectedCountryCode(match.isoCode);
            currentSelectedCountry = match;
          }
        }
      }
    }

    const selectedCountry = currentSelectedCountry;

    const localValue = useMemo(() => {
      if (!value) return "";
      const valStr = String(value);
      if (
        selectedCountry &&
        valStr.startsWith(`+${selectedCountry.phonecode}`)
      ) {
        return valStr
          .slice(selectedCountry.phonecode.length + 1)
          .replace(/^\+/, "");
      }
      return valStr.replace(/^\+\d+\+?/, "").replace(/\D/g, "");
    }, [value, selectedCountry]);

    const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newIso = e.target.value;
      setSelectedCountryCode(newIso);
      const newCountry = countries.find((c) => c.isoCode === newIso);
      if (onChange) {
        onChange(newCountry ? `+${newCountry.phonecode}${localValue}` : localValue);
      }
    };

    const handleLocalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newLocal = e.target.value.replace(/[^0-9]/g, ""); // Only allow numbers
      if (onChange) {
        onChange(
          selectedCountry
            ? `+${selectedCountry.phonecode}${newLocal}`
            : newLocal,
        );
      }
    };

    const wrapperClasses = cn(
      "w-full flex items-center transition-all duration-200 overflow-hidden text-sm text-[#363146]",
      WRAPPER_VARIANTS[variant],
      SIZE_VARIANTS[size],
      disabled && "bg-gray-50 cursor-not-allowed",
      className,
    );

    const labelClasses = cn(
      "block text-xs md:text-sm font-semibold text-[#363146] mb-2 capitalize",
      disabled && "text-gray-400",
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

        <div className={wrapperClasses}>
          {/* Prefix Section (Flag + Dropdown) */}
          <div className="relative flex items-center h-full px-3 hover:bg-gray-50 transition-colors">
            <select
              aria-label="Phone country code"
              value={selectedCountry?.isoCode ?? ""}
              onChange={handleCountryChange}
              disabled={disabled || countries.length === 0}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <option value="">Select country</option>
              {countries.map((c) => (
                <option key={c.isoCode} value={c.isoCode}>
                  {c.name} (+{c.phonecode})
                </option>
              ))}
            </select>

            <span className="text-lg pointer-events-none">
              {selectedCountry?.flag ?? (
                <span className="text-xs">Country</span>
              )}
            </span>
            <span className="pointer-events-none ml-2 flex items-center justify-center">
              <CaretDown />
            </span>
          </div>

          {/* Divider */}
          <div className="w-[1px] h-[60%] bg-[#DFDFEA]"></div>

          {/* Phone Code */}
          <div className="pl-1 text-xs font-medium pointer-events-none shrink-0">
            {selectedCountry ? `+${selectedCountry.phonecode}` : ""}
          </div>

          {/* Actual Input */}
          <input
            id={name}
            ref={ref}
            name={name}
            type="text"
            disabled={disabled || (!!allowedCountries && !selectedCountry)}
            value={localValue}
            onChange={handleLocalChange}
            className="flex-1 w-full h-full outline-none bg-transparent px-2 placeholder:text-[#A8A3BC] placeholder:text-xs text-sm"
            {...rest}
          />
        </div>

        {errorMessage && (
          <p className="text-[10px] md:text-xs mt-1.5 flex items-center gap-2 text-[#f04c4c]">
            {errorMessage}
          </p>
        )}

        {helperText && (
          <p
            className={cn(
              "text-sm mt-1.5 flex justify-start gap-2",
              helperText ? "text-[#ABB2BA]" : "text-[#f04c4c]",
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

PhoneInput.displayName = "PhoneInput";

export default PhoneInput;
