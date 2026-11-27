import { useState } from "react";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select, { type SelectOption } from "@/components/shared/form/select";
import Toggle from "@/components/shared/toggle";
import { CloseIcon } from "@/components/shared/icons";

export interface NewLineItem {
  label: string;
  amount: string;
  /** State of the form's toggle (see `toggle.label` for its meaning). */
  toggled: boolean;
  type?: string;
}

interface AddLineItemFormProps {
  title: string;
  actionLabel: string;
  /** Switch at the bottom of the form, e.g. "One Time Payment". */
  toggle: { label: string; helperText: string };
  onCancel: () => void;
  onSubmit: (item: NewLineItem) => void;
  /** Optional leading dropdown (used by the Add Adjustment flow). */
  typeField?: {
    label: string;
    options: SelectOption[];
  };
}

export const AddLineItemForm = ({
  title,
  actionLabel,
  toggle,
  onCancel,
  onSubmit,
  typeField,
}: AddLineItemFormProps) => {
  const [type, setType] = useState(typeField?.options[0]?.value ?? "");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [toggled, setToggled] = useState(true);

  const submit = () => {
    if (!label.trim() || !amount.trim()) return;
    onSubmit({
      label: label.trim(),
      amount: amount.trim(),
      toggled,
      ...(typeField ? { type } : {}),
    });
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
        {typeField && (
          <Select
            name="lineItemType"
            label={typeField.label}
            optional
            options={typeField.options}
            value={type}
            onChange={(event) => setType(event.target.value)}
          />
        )}
        <Input
          name="lineItemName"
          label="Name"
          optional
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
            <Toggle checked={toggled} onChange={setToggled} />
          </div>
          <p className="mt-1 body-xs text-[#8B83A4]">{toggle.helperText}</p>
        </div>
      </div>
      <div className="mt-6 flex justify-between gap-3">
        <Button size="SMALL" color="WHITE" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="SMALL" onClick={submit}>{actionLabel}</Button>
      </div>
    </div>
  );
};
