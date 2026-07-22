import Input from "@/components/shared/form/input";
import type { CapabilityField } from "@/utils/lib/types/wallet.types";

interface AmountFieldProps {
  field: CapabilityField;
  value: string;
  onChange: (name: string, value: string) => void;
  error?: string;
  currencyCode: string;
}

/** A single currency amount field (field.type === "decimal"). */
const AmountField = ({ field, value, onChange, error, currencyCode }: AmountFieldProps) => (
  <Input
    name={field.name}
    label={field.label}
    optional={!field.required}
    amount
    placeholder="0.00"
    icon={<span className="body-xs font-medium text-gray-500">{currencyCode}</span>}
    iconClassName="left-3"
    className="pl-14"
    value={value}
    onChange={(e) => onChange(field.name, e.target.value)}
    errorMessage={error}
  />
);

export default AmountField;
