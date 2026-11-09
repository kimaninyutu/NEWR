import Input from "@/components/shared/form/input";
import type { CapabilityField } from "@/utils/lib/types/wallet.types";

interface DualAmountFieldProps {
  field: CapabilityField & { pair: NonNullable<CapabilityField["pair"]> };
  value: string;
  pairValue: string;
  onChange: (name: string, value: string) => void;
  error?: string;
  pairError?: string;
  currencyCode: string;
  pairCurrencyCode: string;
}

/**
 * "Send amount" / "receive amount" pair (field.type === "dual_decimal") — the
 * user fills in either side and the other is back-filled from the live rate.
 */
const DualAmountField = ({
  field,
  value,
  pairValue,
  onChange,
  error,
  pairError,
  currencyCode,
  pairCurrencyCode,
}: DualAmountFieldProps) => (
  <div>
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 sm:gap-4 items-end w-full">
      <Input
        name={field.name}
        label={field.label}
        optional={!field.required}
        amount
        placeholder="0.00"
        icon={<span className="body-xs font-medium text-gray-500">{currencyCode}</span>}
        iconClassName="left-3"
        className="pl-14"
        containerClassName="w-full min-w-0"
        value={value}
        onChange={(e) => onChange(field.name, e.target.value)}
        errorMessage={error}
      />
      <div className="flex items-center justify-center pb-2">
        <span className="font-semibold body-sm text-(--color-text-body)">OR</span>
      </div>
      <Input
        name={field.pair.name}
        label={field.pair.label}
        optional={false}
        amount
        placeholder="0.00"
        icon={<span className="body-xs font-medium text-gray-500">{pairCurrencyCode}</span>}
        iconClassName="left-3"
        className="pl-14"
        containerClassName="w-full min-w-0"
        value={pairValue}
        onChange={(e) => onChange(field.pair.name, e.target.value)}
        errorMessage={pairError}
      />
    </div>
    {error && <p className="text-[11px] text-(--color-text-error)">{error}</p>}
    <p className="text-xs text-(--color-text-caption) mt-1">
      Enter the amount to send or the amount the recipient should receive; the other updates automatically.
    </p>
  </div>
);

export default DualAmountField;
