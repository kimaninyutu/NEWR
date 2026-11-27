import { useState } from "react";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select, { type SelectOption } from "@/components/shared/form/select";
import Toggle from "@/components/shared/toggle";
import { CloseIcon } from "@/components/shared/icons";
import { parseAmountInput } from "../../../common/amount-input";

export interface NewLineItem {
  label: string;
  /** The typed amount without currency symbols or separators, e.g. "1200.50". */
  amount: string;
  /** State of the form's toggle (see `toggle.label` for its meaning). */
  toggled: boolean;
  /** The value picked in each of `selects`, by its name. */
  choices: Record<string, string>;
}

/** A leading dropdown, e.g. the adjustment's type or the employee it is for. */
export interface LineItemSelect {
  name: string;
  label: string;
  options: SelectOption[];
  /** Without one the field starts empty and must be picked. */
  defaultValue?: string;
}

interface AddLineItemFormProps {
  title: string;
  actionLabel: string;
  /** Switch at the bottom of the form, e.g. "One Time Payment". */
  toggle: { label: string; helperText: string };
  onCancel: () => void;
  /** May return the API call; its failure is shown here and the form stays open. */
  onSubmit: (item: NewLineItem) => unknown;
  selects?: LineItemSelect[];
}

export const AddLineItemForm = ({
  title,
  actionLabel,
  toggle,
  onCancel,
  onSubmit,
  selects = [],
}: AddLineItemFormProps) => {
  const [choices, setChoices] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      selects.map(({ name, defaultValue }) => [name, defaultValue ?? ""]),
    ),
  );
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [toggled, setToggled] = useState(true);
  const submitting = useGuardedMutation();

  const submit = () => {
    const value = parseAmountInput(amount);
    const unpicked = selects.find(({ name }) => !choices[name]);
    if (unpicked) {
      submitting.setError(`Select the ${unpicked.label.toLowerCase()}.`);
      return;
    }
    if (!label.trim()) return;
    if (!value) {
      submitting.setError("Enter an amount greater than 0.");
      return;
    }
    void submitting.run(
      async () =>
        onSubmit({
          label: label.trim(),
          amount: value,
          toggled,
          choices,
        }),
      () => {},
    );
  };

  return (
    <div className="w-[calc(100vw-32px)] max-w-[374px] rounded-sm bg-white px-4 py-3 shadow-xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="body-lg-semibold text-[#1D1A27]">{title}</h2>
        <button type="button" aria-label="Close" onClick={onCancel}>
          <CloseIcon />
        </button>
      </div>
      <div className="space-y-4">
        {selects.map((select) => (
          <Select
            key={select.name}
            name={select.name}
            label={select.label}
            optional
            options={select.options}
            value={choices[select.name]}
            onChange={(event) =>
              setChoices((current) => ({
                ...current,
                [select.name]: event.target.value,
              }))
            }
          />
        ))}
        <Input
          name="lineItemName"
          label="Name"
          placeholder="Commission"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
        />
        <Input
          name="lineItemAmount"
          label="Amount"
          optional
          placeholder="$200"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <div>
          <div className="flex items-center justify-between">
            <p className="body-sm-semibold text-[#363146]">{toggle.label}</p>
            <Toggle
              checked={toggled}
              onChange={setToggled}
              label={toggle.label}
            />
          </div>
          <p className="mt-1 body-xs text-[#8B83A4]">{toggle.helperText}</p>
        </div>
      </div>
      {submitting.error && (
        <p role="alert" className="mt-4 body-sm text-(--color-text-error)">
          {submitting.error}
        </p>
      )}
      <div className="mt-6 flex justify-between gap-3">
        <Button
          size="SMALL"
          color="WHITE"
          className="w-full"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button size="SMALL" className="w-full" disabled={submitting.busy} onClick={submit}>
          {actionLabel}
        </Button>
      </div>
    </div>
  );
};
