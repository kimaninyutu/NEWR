import Select, { type SelectOption } from "@/components/shared/form/select";
import type { CapabilityField } from "@/utils/lib/types/wallet.types";

interface SelectFieldProps {
  field: CapabilityField;
  value: string;
  onChange: (name: string, value: string) => void;
  error?: string;
  bankOptions?: SelectOption[];
}

/** A dropdown field (field.type === "select") — `bank_id` pulls its options from bankOptions, everything else from field.options. */
const SelectField = ({ field, value, onChange, error, bankOptions }: SelectFieldProps) => {
  const isBeneficiarySelect = field.name === "save_as_beneficiary";
  const options = field.name === "bank_id"
    ? (bankOptions ?? [])
    : (field.options ?? (isBeneficiarySelect ? ["true", "false"] : [])).map((option) => ({
        label: isBeneficiarySelect ? (option === "true" ? "Yes" : "No") : option,
        value: option,
      }));

  return (
    <Select
      name={field.name}
      label={field.label}
      optional={!field.required}
      options={options}
      placeholder={`Select ${field.label}`}
      value={value}
      onChange={(e) => onChange(field.name, e.target.value)}
      errorMessage={error}
    />
  );
};

export default SelectField;
