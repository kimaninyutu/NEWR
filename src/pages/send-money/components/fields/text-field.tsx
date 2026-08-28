import Input from "@/components/shared/form/input";
import { SpinnerIcon } from "@/components/shared/icons";
import type { CapabilityField } from "@/utils/lib/types/wallet.types";

interface TextFieldProps {
  field: CapabilityField;
  value: string;
  onChange: (name: string, value: string) => void;
  error?: string;
  isLookingUp?: boolean;
}

/** A plain text or email field (field.type === "text" | "email") — includes readonly lookup-result fields, which show a spinner while the recipient lookup is in flight. */
const TextField = ({ field, value, onChange, error, isLookingUp }: TextFieldProps) => (
  <Input
    name={field.name}
    label={field.label}
    type={field.type === "email" ? "email" : "text"}
    optional={!field.required}
    disabled={field.readonly}
    maxLength={field.max_length}
    placeholder={field.placeholder ?? (field.type === "email" ? "example@email.com" : field.label)}
    value={value}
    onChange={(e) => onChange(field.name, e.target.value)}
    errorMessage={error}
    icon={isLookingUp ? <SpinnerIcon /> : undefined}
    iconClassName="right-3"
    className={isLookingUp ? "pr-10" : ""}
  />
);

export default TextField;
