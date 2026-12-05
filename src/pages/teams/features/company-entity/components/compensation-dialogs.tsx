import {
  useHiringMetadata,
  selectOptions,
} from "../../../hooks/hiring-form-context";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Input from "@/components/shared/form/input";
import BaseSelect, { type SelectProps } from "@/components/shared/form/select";
import Button from "@/components/shared/form/button";
import {
  type CompensationAllowance,
  type CompensationDeduction,
  type CompensationDevice,
} from "@/utils/lib/form-validation/employee-company-validation";
import { CloseIcon } from "@/components/shared/icons";

const read = (data: FormData, name: string) =>
  String(data.get(name) ?? "").trim();
// Amount inputs show thousands separators; the API takes the bare number.
const readAmount = (data: FormData, name: string) =>
  read(data, name).replaceAll(",", "");

function Select(props: SelectProps) {
  const [value, setValue] = useState("");
  return (
    <BaseSelect
      {...props}
      value={props.value ?? value}
      onChange={(event) => {
        setValue(event.target.value);
        props.onChange?.(event);
      }}
    />
  );
}

export function CompensationDialog({
  title,
  onClose,
  children,
  layout = "form",
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  layout?: "form" | "table";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    if (layout === "table") dialog?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [layout]);
  return (
    <dialog
      ref={ref}
      aria-labelledby="compensation-dialog-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          onClose();
      }}
      className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto bg-white text-(--color-text-body) backdrop:bg-black/20 ${layout === "table" ? "max-w-5xl rounded-xl px-6 py-4 sm:px-10" : "max-w-[480px] rounded p-6"}`}
    >
      <div
        className={
          layout === "table"
            ? "mb-2 flex justify-end"
            : "mb-6 flex items-center justify-between gap-4"
        }
      >
        <h2
          id="compensation-dialog-title"
          className={layout === "table" ? "sr-only" : "text-sm font-semibold"}
        >
          {title}
        </h2>
        <button type="button" aria-label={`Close ${title}`} onClick={onClose}>
          <CloseIcon size="20" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function DialogActions({ onClose }: { onClose: () => void }) {
  return (
    <div className="mt-6 flex gap-4">
      <Button
        color="WHITE"
        size="SMALL"
        className="h-9 min-w-0 flex-1 px-4 py-0 text-xs"
        onClick={onClose}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        size="SMALL"
        className="h-9 min-w-0 flex-1 px-4 py-0 text-xs"
      >
        Save
      </Button>
    </div>
  );
}

export function AllowanceDialog({
  currency,
  payFrequency,
  initialValue,
  onSave,
  onClose,
}: {
  currency: string;
  payFrequency: string;
  initialValue?: CompensationAllowance;
  onSave: (value: CompensationAllowance) => void;
  onClose: () => void;
}) {
  const metadata = useHiringMetadata();
  const [allowanceType, setAllowanceType] = useState(initialValue?.allowance_type ?? "");
  const [effectiveOn, setEffectiveOn] = useState(initialValue?.effective_on ?? "");
  const [dateError, setDateError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const effective = read(data, "effective_on");
    const unassign = read(data, "unassign_on");
    if (effective && unassign && unassign < effective) {
      setDateError("Unassign date must be on or after the effective date.");
      return;
    }
    const name = read(data, "allowance_name");
    if (
      !name ||
      !metadata.allowance_types.some((type) => type.key === allowanceType)
    )
      return;
    onSave({
      name,
      amount: readAmount(data, "allowance_amount"),
      frequency: payFrequency,
      allowance_type: allowanceType,
      currency: read(data, "allowance_currency"),
      effective_on: effective,
      unassign_on: unassign,
    });
    onClose();
  };
  return (
    <CompensationDialog title={initialValue ? "Edit allowance" : "Add allowance"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Select
          label="Allowance Type"
          name="allowance_type"
          optional
          required
          options={selectOptions(metadata.allowance_types)}
          value={allowanceType}
          onChange={(event) => setAllowanceType(event.target.value)}
        />
        <Input
          label="Name"
          name="allowance_name"
          placeholder="Commission"
          optional
          required
          maxLength={100}
          pattern=".*\S.*"
          defaultValue={initialValue?.name}
        />
        <div>
          <label
            htmlFor="allowance_amount"
            className="mb-2 block text-sm font-semibold"
          >
            Recurring amount per pay period (if applicable)
          </label>
          <div className="flex overflow-hidden rounded border border-[#DFDFEA]">
            <select
              name="allowance_currency"
              aria-label="Allowance currency"
              defaultValue={currency}
              className="shrink-0 bg-white px-2 text-sm"
            >
              {selectOptions(metadata.currencies)
                .filter((item) => item.value === currency)
                .map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.value}
                  </option>
                ))}
            </select>
            <Input
              name="allowance_amount"
              amount
              maxDecimals={4}
              inputMode="decimal"
              placeholder="120,000"
              required
              // Must hold a non-zero digit: the amount must be above zero.
              pattern=".*[1-9].*"
              title="Enter an amount above zero"
              className="rounded-none border-0"
              defaultValue={initialValue?.amount}
            />
          </div>
        </div>
        <div>
          <label
            htmlFor="effective_on"
            className="block text-sm text-[#363146]"
          >
            Effective on
          </label>
          <p className="mb-2 mt-1 text-xs text-[#514A68]">
            When should this change start?
          </p>
          <div>
            <Input
              name="effective_on"
              type="date"
              optional
              value={effectiveOn}
              onChange={(event) => {
                setEffectiveOn(event.target.value);
                setDateError("");
              }}
            />
          </div>
          <p className="mt-3 text-xs text-[#8B83A4]">
            Applies to all payrolls processed from now on, even if dated in the
            past.
          </p>
        </div>
        <div>
          <label htmlFor="unassign_on" className="block text-sm text-[#363146]">
            Unassign on
          </label>
          <p className="mb-2 mt-1 text-xs text-[#514A68]">
            When should this pay type be unassigned?
          </p>
          <Input
            name="unassign_on"
            type="date"
            min={effectiveOn || undefined}
            optional
            errorMessage={dateError}
            defaultValue={initialValue?.unassign_on}
          />
        </div>
        <DialogActions onClose={onClose} />
      </form>
    </CompensationDialog>
  );
}

function DeductionAmounts({
  prefix,
  title,
  subtitle,
  initialValue,
}: {
  prefix: string;
  title: string;
  subtitle: string;
  initialValue?: string;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 text-xs text-(--color-text-caption)">{subtitle}</p>
      </div>
      <input type="hidden" name={`${prefix}_calculation`} value="fixed" />
      <Input
        label="Amount per paycheque"
        name={`${prefix}_amount`}
        amount
        maxDecimals={4}
        inputMode="decimal"
        placeholder="0"
        optional
        defaultValue={initialValue}
      />
    </section>
  );
}

export function DeductionDialog({
  initialValue,
  onSave,
  onClose,
}: {
  initialValue?: CompensationDeduction;
  onSave: (value: CompensationDeduction) => void;
  onClose: () => void;
}) {
  const metadata = useHiringMetadata();
  const [category, setCategory] = useState(initialValue?.category ?? "");
  return (
    <CompensationDialog title={initialValue ? "Edit deduction or contribution" : "Deductions and Contributions"} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          onSave({
            category,
            type: read(data, "deduction_plan"),
            description: read(data, "deduction_description"),
            provider: read(data, "deduction_provider"),
            employee: {
              calculation: "fixed",
              amount: readAmount(data, "employee_amount") || "0",
            },
            company: {
              calculation: "fixed",
              amount: readAmount(data, "company_amount") || "0",
            },
            effective_date: read(data, "deduction_effective"),
            end_date: read(data, "deduction_end"),
          });
          onClose();
        }}
      >
        <Select
          label="Deduction/contribution type"
          name="deduction_category"
          required
          options={selectOptions(metadata.deduction_types)}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        />
        {category && (
          <>
            <Input
              label="Description (appears on paycheque)"
              name="deduction_description"
              required
              maxLength={150}
              pattern=".*\S.*"
              defaultValue={initialValue?.description}
            />
            <Input label="Provider" name="deduction_provider" optional defaultValue={initialValue?.provider} />
            <Input label="Plan" name="deduction_plan" optional defaultValue={initialValue?.type} />
            <DeductionAmounts
              prefix="employee"
              title="Employee Deduction"
              subtitle="Amount deducted from the employee’s paycheque."
              initialValue={initialValue?.employee.amount}
            />
            <DeductionAmounts
              prefix="company"
              title="Company contribution"
              subtitle="Amount contributed by the company."
              initialValue={initialValue?.company?.amount}
            />
            <Input
              label="Effective Date"
              name="deduction_effective"
              type="date"
              optional
              defaultValue={initialValue?.effective_date}
            />
            <Input label="End Date" name="deduction_end" type="date" optional defaultValue={initialValue?.end_date} />
          </>
        )}
        <DialogActions onClose={onClose} />
      </form>
    </CompensationDialog>
  );
}
export function DeviceDialog({
  onSave,
  onClose,
}: {
  onSave: (value: CompensationDevice) => void;
  onClose: () => void;
}) {
  return (
    <CompensationDialog title="Tools and Devices" onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const name = read(data, "device_name");
          const serial_number = read(data, "serial_number");
          if (!name || !serial_number) return;
          onSave({ name, serial_number });
          onClose();
        }}
      >
        <Input
          label="Tool or Device name"
          name="device_name"
          placeholder="Macbook Pro M1 2020"
          optional
          required
          maxLength={150}
          pattern=".*\S.*"
        />
        <Input
          label="Serial Number"
          name="serial_number"
          placeholder="MQH254778876W67"
          optional
          required
          maxLength={150}
          pattern=".*\S.*"
        />
        <DialogActions onClose={onClose} />
      </form>
    </CompensationDialog>
  );
}
