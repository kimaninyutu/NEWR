import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Textarea from "@/components/shared/form/textarea";
import Button from "@/components/shared/form/button";
import Toggle from "@/components/shared/toggle";
import { BillDialog } from "./components";
import { BillFileField } from "./bill-item-form";
import { billMoney, localDate } from "./read-formatters";
import { billError } from "./bill-error";
import {
  invoiceChangeTypes,
  type CycleDraftInvoice,
  type InvoiceAdjustment,
} from "./invoice-cycle";

type Values = Omit<InvoiceAdjustment, "agreement">;

export default function EditInvoiceDialog({
  invoice,
  onClose,
  onSave,
}: {
  invoice: CycleDraftInvoice;
  onClose: () => void;
  onSave: (adjustment: InvoiceAdjustment) => Promise<void>;
}) {
  const [agreement, setAgreement] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: {
      change_type: "rate_increase",
      currency: invoice.currency,
      amount: "",
      effective_from: invoice.period_start || localDate(),
      reason: "",
      apply_to_future: true,
    },
  });
  const close = () => {
    if (!busy) onClose();
  };
  return (
    <BillDialog
      title="Edit invoice"
      onClose={close}
      className="max-w-[500px]"
    >
      <p className="-mt-2 mb-6 body-sm text-(--color-text-body)">
        {invoice.contractor} · {invoice.contract_number} · Current amount{" "}
        {billMoney(invoice.amount, invoice.currency)}
      </p>
      <form
        className="space-y-6"
        onSubmit={(event) =>
          void handleSubmit(async (values) => {
            setBusy(true);
            setError("");
            try {
              await onSave({ ...values, agreement });
            } catch (failure) {
              setError(billError(failure));
              setBusy(false);
            }
          })(event)
        }
      >
        <fieldset disabled={busy} className="space-y-6">
          <Controller
            name="change_type"
            control={control}
            rules={{ required: "Choose a change type" }}
            render={({ field }) => (
              <Select
                {...field}
                label="Change type"
                options={invoiceChangeTypes}
                errorMessage={errors.change_type?.message}
              />
            )}
          />
          {/* Locked to the contract currency, like every other bill form. */}
          <Controller
            name="currency"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Currency"
                disabled
                options={[{ value: invoice.currency, label: invoice.currency }]}
              />
            )}
          />
          <Controller
            name="amount"
            control={control}
            rules={{
              required: "Enter the new amount",
              validate: (value) =>
                (/^\d+(\.\d{1,2})?$/.test(value.replaceAll(",", "")) &&
                  Number(value.replaceAll(",", "")) > 0) ||
                "Enter a positive amount with at most two decimal places",
            }}
            render={({ field }) => (
              <Input
                {...field}
                label="New amount"
                amount
                placeholder={invoice.amount}
                errorMessage={errors.amount?.message}
              />
            )}
          />
          <Input
            label="Effective from"
            type="date"
            {...register("effective_from", { required: "Choose a date" })}
            errorMessage={errors.effective_from?.message}
          />
          <Textarea
            label="Reason for change"
            rows={4}
            maxLength={1000}
            placeholder="Explain why this invoice is changing"
            {...register("reason", {
              validate: (value) =>
                value.trim() !== "" || "Add a reason for this change",
              maxLength: { value: 1000, message: "Use at most 1000 characters" },
            })}
            errorMessage={errors.reason?.message}
          />
          <BillFileField
            file={agreement}
            onChange={setAgreement}
            label="Attach the signed agreement (optional)"
          />
          <Controller
            name="apply_to_future"
            control={control}
            render={({ field }) => (
              <div className="flex items-center justify-between gap-4 body-sm">
                <span>Apply this amount to future invoices</span>
                <Toggle
                  checked={field.value}
                  onChange={field.onChange}
                  label="Apply this amount to future invoices"
                />
              </div>
            )}
          />
        </fieldset>
        {error && (
          <p role="alert" className="body-xs text-(--color-text-error)">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-6">
          <Button size="SMALL" color="WHITE" disabled={busy} onClick={close}>
            Cancel
          </Button>
          <Button size="SMALL" type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </BillDialog>
  );
}
