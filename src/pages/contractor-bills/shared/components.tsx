import { cn } from "@/utils/utils";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import {
  CloseIcon,
  DotsIcon,
  ArrowLeft,
  FilterIcon,
} from "@/components/shared/icons";

export function CurrencyFlag({ currency }: { currency: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0 overflow-hidden rounded-full"
      role="img"
      aria-label={`${currency} flag`}
    >
      <rect width="24" height="24" fill="white" />
      {currency === "CAD" && (
        <g fill="#e52228">
          <path d="M0 0h6v24H0zM18 0h6v24h-6z" />
          <path d="m12 4-1.4 3.7-1.7-1 .5 4-2.2-1.4.5 2.3-1.5.4 4.6 4.1-.5 1.5 1.4-.3V21h.6v-3.7l1.4.3-.5-1.5 4.6-4.1-1.5-.4.5-2.3-2.2 1.4.5-4-1.7 1z" />
        </g>
      )}
      {currency === "GBP" && (
        <>
          <rect width="24" height="24" fill="#21468b" />
          <path d="m0 0 24 24m0-24L0 24" stroke="white" strokeWidth="5" />
          <path d="m0 0 24 24m0-24L0 24" stroke="#c8102e" strokeWidth="2" />
          <path d="M12 0v24M0 12h24" stroke="white" strokeWidth="8" />
          <path d="M12 0v24M0 12h24" stroke="#c8102e" strokeWidth="4" />
        </>
      )}
      {currency === "USD" && (
        <>
          {Array.from({ length: 7 }, (_, index) => (
            <rect
              key={index}
              y={(index * 24) / 7}
              width="24"
              height={24 / 14}
              fill="#b22234"
            />
          ))}
          <rect width="12" height="13" fill="#3c3b6e" />
          {Array.from({ length: 9 }, (_, index) => (
            <circle
              key={index}
              cx={2 + (index % 3) * 4}
              cy={2 + Math.floor(index / 3) * 4}
              r=".7"
              fill="white"
            />
          ))}
        </>
      )}
      {currency === "NGN" && (
        <path d="M0 0h8v24H0zM16 0h8v24h-8z" fill="#008751" />
      )}
    </svg>
  );
}

export function Status({ value }: { value: string }) {
  const color = ["Paid", "Completed", "Active", "Approved"].includes(value)
    ? "text-(--color-text-success)"
    : [
          "Failed",
          "Overdue",
          "Terminated",
          "Denied",
          "Rejected",
          "Removed",
        ].includes(value)
      ? "text-(--color-text-error)"
      : value === "Pending"
        ? "text-(--color-text-warning)"
        : "text-(--color-text-caption)";
  return <span className={color}>{value}</span>;
}

export function BillPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`border border-(--color-secondary) bg-(--color-surface-primary) p-6 ${className}`}
    >
      {children}
    </section>
  );
}
export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="mb-8 inline-flex items-center gap-3 body-sm"
      onClick={onClick}
    >
      <ArrowLeft />
      Back
    </button>
  );
}
export function TextAction({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="body-xs text-(--color-text-active) hover:underline"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function BillDialog({
  title,
  onClose,
  children,
  hidden = false,
  className,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  hidden?: boolean;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    container.current
      ?.querySelector<HTMLElement>("button,input,select,textarea")
      ?.focus();
    return () => previous?.focus();
  }, [hidden]);
  useEffect(() => {
    const node = container.current;
    const focusable = () =>
      Array.from(
        node?.querySelectorAll<HTMLElement>(
          "button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]",
        ) ?? [],
      ).filter((element) => element.getClientRects().length);
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "Tab") {
        const elements = focusable();
        const first = elements[0];
        const last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    node?.addEventListener("keydown", key);
    return () => {
      node?.removeEventListener("keydown", key);
    };
  }, [onClose, hidden]);
  return (
    <Modal
      isOpen={!hidden}
      onClose={onClose}
      className={cn("max-w-[440px] rounded-[3px]", className)}
    >
      <div
        ref={container}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] overflow-y-auto p-6 body-sm text-(--color-text-body) [&_button]:normal-case [&_label]:normal-case"
      >
        <div className="mb-6 flex items-center justify-between gap-5">
          <h2 className="body-md-semibold text-(--color-text-heading)">
            {title}
          </h2>
          <button type="button" aria-label={`Close ${title}`} onClick={onClose}>
            <CloseIcon color="var(--color-text-error)" />
          </button>
        </div>
        {children}
      </div>
    </Modal>
  );
}

export function RowMenu({
  label,
  actions,
}: {
  label: string;
  actions: { label: string; icon?: ReactNode; onClick: () => void }[];
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement | null>(null);
  // The trigger's on-screen box, taken when the menu opens.
  const [anchor, setAnchor] = useState<DOMRect>();
  // Floats the menu beside the trigger once its size is known: below it when
  // it fits, otherwise above it, and always inside the viewport. Runs before
  // paint, so the menu never shows in the wrong place.
  const place = (node: HTMLDivElement | null) => {
    menu.current = node;
    if (!node || !anchor) return;
    const gap = 4;
    const margin = 8;
    const { offsetWidth: width, offsetHeight: height } = node;
    const below = anchor.bottom + gap;
    const top =
      below + height <= window.innerHeight - margin
        ? below
        : Math.max(margin, anchor.top - gap - height);
    const left = Math.min(
      Math.max(margin, anchor.right - width),
      window.innerWidth - width - margin,
    );
    node.style.top = `${top}px`;
    node.style.left = `${left}px`;
  };
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (
        !root.current?.contains(event.target as Node) &&
        !menu.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    const closeOnScroll = () => setOpen(false);
    document.addEventListener("pointerdown", close);
    window.addEventListener("scroll", closeOnScroll, true);
    window.addEventListener("resize", closeOnScroll);
    return () => {
      document.removeEventListener("pointerdown", close);
      window.removeEventListener("scroll", closeOnScroll, true);
      window.removeEventListener("resize", closeOnScroll);
    };
  }, [open]);
  return (
    <div
      ref={root}
      className="relative inline-block text-left"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={(event) => {
          setAnchor(event.currentTarget.getBoundingClientRect());
          setOpen(!open);
        }}
        className="p-1 text-(--color-text-caption)"
      >
        <DotsIcon />
      </button>
      {open &&
        createPortal(
          <div
            ref={place}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
            role="menu"
            className="fixed left-0 top-0 z-[100] max-h-[calc(100vh-16px)] w-[190px] overflow-y-auto rounded border border-(--color-primary) bg-(--color-surface-primary) p-1 shadow-lg"
          >
            {actions.map((action) => (
              <button
                type="button"
                role="menuitem"
                key={action.label}
                onClick={() => {
                  setOpen(false);
                  action.onClick();
                }}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left body-xs hover:bg-(--color-secondary) [&_svg]:size-4"
              >
                {action.icon}
                {action.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}

// The error line and Cancel / submit pair at the bottom of a dialog form.
export function BillFormActions({
  busy,
  error,
  submitLabel,
  busyLabel,
  onCancel,
}: {
  busy: boolean;
  error?: string;
  submitLabel: string;
  busyLabel: string;
  onCancel: () => void;
}) {
  return (
    <>
      {error && (
        <p
          role="alert"
          className="whitespace-pre-line body-xs text-(--color-text-error)"
        >
          {error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-6">
        <Button size="SMALL" color="WHITE" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button size="SMALL" type="submit" disabled={busy}>
          {busy ? busyLabel : submitLabel}
        </Button>
      </div>
    </>
  );
}

// A second step before an action that moves money or can't be undone.
export function BillConfirm({
  title,
  details,
  children,
  confirmLabel,
  busyLabel,
  busy,
  confirmDisabled,
  error,
  onConfirm,
  onClose,
}: {
  title: string;
  details: [string, ReactNode][];
  children?: ReactNode;
  confirmLabel: string;
  busyLabel: string;
  busy: boolean;
  confirmDisabled?: boolean;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <BillDialog
      title={title}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <dl className="space-y-3 rounded bg-(--color-secondary)/30 p-4 body-xs">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-(--color-text-caption)">{label}</dt>
            <dd className="text-right body-xs-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {children && <div className="mt-4 body-xs">{children}</div>}
      {error && (
        <p role="alert" className="mt-4 body-xs text-(--color-text-error)">
          {error}
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-6">
        <Button size="SMALL" color="WHITE" disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        <Button
          size="SMALL"
          disabled={busy || confirmDisabled}
          onClick={onConfirm}
        >
          {busy ? busyLabel : confirmLabel}
        </Button>
      </div>
    </BillDialog>
  );
}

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
          className="absolute left-0 top-full z-20 mt-2 w-44 overflow-hidden rounded border border-(--color-primary) bg-(--color-surface-primary) py-1 shadow-lg"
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
