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
import { ChevronDownIcon } from "@/components/shared/icons";
import {
  CURRENCIES,
  type CompensationAllowance,
  type CompensationDeduction,
  type CompensationDevice,
} from "@/utils/lib/form-validation/employee-company-validation";

const options = (labels: string[]) =>
  labels.map((label) => ({ label, value: label }));
const read = (data: FormData, name: string) =>
  String(data.get(name) ?? "").trim();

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

const DEDUCTION_CATEGORIES = [
  "Other deductions",
  "Taxable benefits (non-cash)",
  "Health insurance",
  "Retirement plan",
];
const deductionTypes: Record<string, string[]> = {
  "Other deductions": ["Cash Advance Repayment"],
  "Taxable benefits (non-cash)": [],
  "Health insurance": ["Private Health Care"],
  "Retirement plan": [],
};

export function CompensationDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);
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
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[480px] overflow-y-auto rounded bg-white p-6 text-[#363146] backdrop:bg-black/20"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="compensation-dialog-title" className="text-sm font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label={`Close ${title}`}
          onClick={onClose}
          className="text-xl leading-none text-[#F04C4C]"
        >
          ×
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
      <Button type="submit" size="SMALL" className="h-9 min-w-0 flex-1 px-4 py-0 text-xs">
        Save
      </Button>
    </div>
  );
}

export function AllowanceDialog({
  currency,
  onSave,
  onClose,
}: {
  currency: string;
  onSave: (value: CompensationAllowance) => void;
  onClose: () => void;
}) {
  const [allowanceType, setAllowanceType] = useState("");
  const [effectiveOn, setEffectiveOn] = useState("");
  const [dateError, setDateError] = useState("");
  const custom = allowanceType === "New Allowance Type";
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const effective = read(data, "effective_on");
    const unassign = read(data, "unassign_on");
    if (effective && unassign && unassign < effective) {
      setDateError("Unassign date must be on or after the effective date.");
      return;
    }
    const name = custom ? read(data, "allowance_name") : allowanceType;
    if (!name) return;
    onSave({
      name,
      amount: read(data, "allowance_amount"),
      frequency: "monthly",
      allowance_type: custom
        ? read(data, "custom_allowance_type")
        : allowanceType,
      currency: read(data, "allowance_currency"),
      effective_on: effective,
      unassign_on: unassign,
    });
    onClose();
  };
  return (
    <CompensationDialog title="Add allowance" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Select
          label="Allowance Type"
          name="allowance_type"
          optional
          required
          options={options(["Commission", "Bonus", "New Allowance Type"])}
          value={allowanceType}
          onChange={(event) => setAllowanceType(event.target.value)}
        />
        {custom && (
          <>
            <Input
              label="Name"
              name="allowance_name"
              placeholder="Commission"
              optional
              required
              maxLength={100}
              pattern=".*\S.*"
            />
            <Select
              label="Type"
              name="custom_allowance_type"
              optional
              required
              placeholder="Commission"
              options={options(["Commission"])}
            />
          </>
        )}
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
              {CURRENCIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.value}
                </option>
              ))}
            </select>
            <Input
              name="allowance_amount"
              type="number"
              placeholder="120,000"
              min="0.0001"
              step="0.0001"
              required
              className="rounded-none border-0"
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
}: {
  prefix: string;
  title: string;
  subtitle: string;
}) {
  const [calculation, setCalculation] = useState("");
  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 text-xs text-[#8B83A4]">{subtitle}</p>
      </div>
      <Select
        label="Calculated as"
        name={`${prefix}_calculation`}
        optional
        required
        placeholder=" "
        options={[
          { label: "Fixed amount", value: "fixed" },
          { label: "Percentage", value: "percentage" },
        ]}
        value={calculation}
        onChange={(event) => setCalculation(event.target.value)}
      />
      <Input
        label={
          calculation === "percentage"
            ? "Percentage per paycheque"
            : "Amount per paycheque"
        }
        name={`${prefix}_amount`}
        type="number"
        min="0"
        max={calculation === "percentage" ? "100" : undefined}
        step="0.0001"
        placeholder={calculation === "percentage" ? "5" : "$20"}
        optional
        required
        icon={prefix === "company" ? <ChevronDownIcon /> : undefined}
        iconClassName="right-3 pointer-events-none"
      />
      <Input
        label="Annual Maximum"
        name={`${prefix}_maximum`}
        type="number"
        min="0"
        step="0.0001"
        placeholder="$20"
        optional
        icon={prefix === "company" ? <ChevronDownIcon /> : undefined}
        iconClassName="right-3 pointer-events-none"
      />
    </section>
  );
}

export function DeductionDialog({
  onSave,
  onClose,
}: {
  onSave: (value: CompensationDeduction) => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const amounts = (prefix: string) => ({
      calculation: read(data, `${prefix}_calculation`) as
        | "fixed"
        | "percentage",
      amount: read(data, `${prefix}_amount`),
      annual_maximum: read(data, `${prefix}_maximum`),
    });
    const description = read(data, "deduction_description");
    if (!category || !description) return;
    onSave({
      category,
      type: read(data, "deduction_type"),
      description,
      employee: amounts("employee"),
      ...(category !== "Other deductions"
        ? { company: amounts("company") }
        : {}),
    });
    onClose();
  };
  const typeLabel =
    category === "Health insurance"
      ? "Health insurance type"
      : category === "Retirement plan"
        ? "Retirement Plan Type"
        : category === "Taxable benefits (non-cash)"
          ? "Taxable Benefit Type"
          : "Other deductions type";
  return (
    <CompensationDialog title="Deductions and Contributions" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Select
          label="Deduction/contribution type"
          name="deduction_category"
          optional
          required
          options={options(DEDUCTION_CATEGORIES)}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        />
        {category && (
          <div key={category} className="space-y-5">
            <Select
              label={typeLabel}
              name="deduction_type"
              optional
              required
              placeholder=" "
              options={options(deductionTypes[category])}
            />
            <Input
              label="Description (appears on paycheque)"
              name="deduction_description"
              required
              maxLength={150}
              pattern=".*\S.*"
            />
            <DeductionAmounts
              prefix="employee"
              title="Employee Deduction"
              subtitle="Specify the amount deducted from the employee’s paycheque for the selected deduction or contribution type."
            />
            {category !== "Other deductions" && (
              <DeductionAmounts
                prefix="company"
                title="Company contribution"
                subtitle="We’ll track your contributions, but it’s your responsibility to pay your provider."
              />
            )}
          </div>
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
