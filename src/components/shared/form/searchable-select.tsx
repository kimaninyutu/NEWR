import { cn } from "@/utils/utils";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDownIcon, SearchIcon, CheckIcon } from "@/components/shared/icons";

const VARIANTS = {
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

type Variant = keyof typeof VARIANTS;
type Size = keyof typeof SIZE_VARIANTS;

export interface SearchableSelectOption {
  value: string;
  label: string;
}

export interface SearchableSelectProps {
  label?: string;
  name: string;
  options: SearchableSelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  size?: Size;
  variant?: Variant;
  disabled?: boolean;
  optional?: boolean;
  errorMessage?: string;
  helperText?: string;
  helperTextClassName?: string;
  labelClassName?: string;
  containerClassName?: string;
  placeholder?: string;
  searchPlaceholder?: string;
}

// A searchable dropdown for long option lists (e.g. the ~1,000-entry NAICS industry list) where a
// plain <select> would be unusable. Filters client-side over the full `options` list already loaded
// (no network calls) by matching the query against both `label` and `value`.
const SearchableSelect = ({
  label,
  name,
  options,
  value,
  onChange,
  onBlur,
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
  searchPlaceholder = "Search...",
}: SearchableSelectProps & { className?: string }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(normalized) ||
        option.value.toLowerCase().includes(normalized),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
        onBlur?.();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onBlur]);

  const triggerClasses = cn(
    "w-full flex items-center justify-between gap-2 outline-none transition-all duration-200 bg-white text-left truncate",
    VARIANTS[variant],
    SIZE_VARIANTS[size],
    disabled && "bg-gray-50 cursor-not-allowed text-gray-500",
    !selected && "text-[#A8A3BC]",
    errorMessage && "border-[#F04C4C] focus:border-[#F04C4C]",
    className,
  );

  const labelClasses = cn(
    "block text-xs md:text-sm font-semibold text-[#363146] mb-2 capitalize",
    disabled && "text-gray-400",
    labelClassName,
  );

  return (
    <div
      className={cn("w-full", containerClassName)}
      ref={containerRef}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        setOpen(false);
        setQuery("");
        onBlur?.();
      }}
    >
      {label && (
        <label htmlFor={name} className={labelClasses}>
          {label}
          <span className="text-[#f04c4c]">{optional ? "" : "*"}</span>
        </label>
      )}

      <div className="relative">
        <button
          id={name}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-invalid={!!errorMessage}
          className={triggerClasses}
          onClick={() => setOpen((prev) => !prev)}
          title={selected?.label || placeholder}
        >
          <span className="truncate">{selected ? selected.label : placeholder}</span>
          <ChevronDownIcon />
        </button>

        {open && !disabled && (
          <div className="absolute z-20 mt-1 w-full rounded-md border border-[#DFDFEA] bg-white shadow-lg">
            <div className="flex items-center gap-2 border-b border-[#DFDFEA] px-3 py-2">
              <SearchIcon />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full text-sm outline-none placeholder:text-[#A8A3BC]"
              />
            </div>

            <ul
              role="listbox"
              aria-label={label}
              className="max-h-80 overflow-y-auto py-1"
            >
              {filteredOptions.length === 0 && (
                <li role="presentation" className="px-3 py-2 text-sm text-[#A8A3BC]">
                  No matches found
                </li>
              )}
              {filteredOptions.map((option) => (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={option.value === value}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50",
                      option.value === value && "bg-primary/5 font-medium text-primary",
                    )}
                    onClick={() => {
                      onChange?.(option.value);
                      setOpen(false);
                      setQuery("");
                      onBlur?.();
                    }}
                  >
                    <span>{option.label}</span>
                    {option.value === value && (
                      <span className="shrink-0">
                        <CheckIcon />
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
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
    </div>
  );
};

export default SearchableSelect;
