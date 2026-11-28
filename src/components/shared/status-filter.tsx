import { useEffect, useRef, useState } from "react";
import Button from "@/components/shared/form/button";
import { FilterIcon } from "@/components/shared/icons";
import { cn } from "@/utils/utils";

// Single-select status menu: the popover is the list itself, so there is no
// second dropdown inside it. Picking an option applies it and closes.
export function StatusFilter({
  id,
  label,
  options,
  value,
  onChange,
  buttonLabel,
}: {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  buttonLabel: (selected?: { value: string; label: string }) => string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);
  const selected = value
    ? options.find((option) => option.value === value)
    : undefined;
  return (
    <div className="relative" ref={root}>
      <Button
        size="SMALL"
        color="WHITE"
        variant="SECONDARY"
        className="h-9 gap-2 px-3 py-0 body-xs [&_svg]:size-4"
        icon={<FilterIcon />}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {buttonLabel(selected)}
      </Button>
      {open && (
        <ul
          id={id}
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-full z-20 mt-2 max-h-50 w-44 overflow-y-auto rounded border border-(--color-primary) bg-(--color-surface-primary) py-1 shadow-lg"
        >
          {options.map((option) => (
            <li key={option.value || "all"} role="none">
              <button
                type="button"
                role="option"
                aria-selected={value === option.value}
                className={cn(
                  "flex w-full items-center justify-between px-3 py-2 text-left body-xs hover:bg-(--color-secondary)/40",
                  value === option.value &&
                    "body-xs-medium text-(--color-text-active)",
                )}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                {option.label}
                {value === option.value && (
                  <svg
                    width="12"
                    height="9"
                    viewBox="0 0 13 10"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M11.5655 0.900391L4.2329 8.23319L0.899902 4.9001"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      stroke="currentColor"
                    />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
