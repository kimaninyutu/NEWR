import type { SelectOption } from "@/components/shared/form/select";
import type { CapabilityField } from "@/utils/lib/types/wallet.types";
import AmountField from "./fields/amount-field";
import DualAmountField from "./fields/dual-amount-field";
import SelectField from "./fields/select-field";
import TextField from "./fields/text-field";

interface DynamicFieldProps {
  field: CapabilityField;
  value: string;
  onChange: (name: string, value: string) => void;
  error?: string;
  currencyCode?: string;
  pairValue?: string;
  pairError?: string;
  pairCurrencyCode?: string;
  bankOptions?: SelectOption[];
  isLookingUp?: boolean;
}

/** Renders the right input for a capability field based on its `type`. One field type, one component — see ./fields. */
const DynamicField = ({
  field,
  value,
  onChange,
  error,
  currencyCode = "",
  pairValue = "",
  pairError,
  pairCurrencyCode = "",
  bankOptions,
  isLookingUp,
}: DynamicFieldProps) => {
  if (field.name === "save_as_beneficiary") {
    return (
      <div>
        <label className="flex cursor-pointer items-center gap-2 body-xs text-(--color-text-body)">
          <input
            type="checkbox"
            name={field.name}
            checked={value === "true"}
            onChange={(event) => onChange(field.name, event.target.checked ? "true" : "false")}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${field.name}-error` : undefined}
          />
          {field.label}
        </label>
        {error && <p id={`${field.name}-error`} className="mt-1 text-[11px] text-(--color-text-error)">{error}</p>}
      </div>
    );
  }

  if (field.type === "dual_decimal" && field.pair) {
    return (
      <DualAmountField
        field={field as CapabilityField & { pair: NonNullable<CapabilityField["pair"]> }}
        value={value}
        pairValue={pairValue}
        onChange={onChange}
        error={error}
        pairError={pairError}
        currencyCode={currencyCode}
        pairCurrencyCode={pairCurrencyCode}
      />
    );
  }

  if (field.type === "decimal") {
    return <AmountField field={field} value={value} onChange={onChange} error={error} currencyCode={currencyCode} />;
  }

  if (field.type === "select") {
    return <SelectField field={field} value={value} onChange={onChange} error={error} bankOptions={bankOptions} />;
  }

  // email / text (including readonly lookup-result fields)
  return <TextField field={field} value={value} onChange={onChange} error={error} isLookingUp={isLookingUp} />;
};

export default DynamicField;
