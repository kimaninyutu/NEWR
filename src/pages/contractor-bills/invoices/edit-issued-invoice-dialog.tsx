import { Controller, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { ContractorInvoice } from "@/utils/lib/types/contractor-bills.types";
import { BillDialog, BillFormActions } from "../shared/components";
import { billMoney } from "../shared/read-formatters";
import {
  bareAmount,
  editIssuedInvoice,
  sameCents,
  validInvoiceAmount,
} from "./invoice-actions";
import { useDialogSubmit } from "@/api/hooks/use-dialog-submit";

interface Values {
  amount: string;
  reason: string;
}
const FIELDS = ["amount", "reason"] as const;

// Corrects the total of an issued, unpaid invoice. The difference becomes an
// adjustment line on the invoice, and its version goes up.
export default function EditIssuedInvoiceDialog({
  invoice,
  onClose,
  onSaved,
}: {
  invoice: ContractorInvoice;
  onClose: () => void;
  onSaved: (invoice: ContractorInvoice) => void;
}) {
  const businessId = useSelector(selectBusinessId);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({ defaultValues: { amount: "", reason: "" } });
  const { busy, error, submit } = useDialogSubmit(setError, FIELDS);
  const close = () => {
    if (!busy) onClose();
  };
  const save = async (values: Values) => {
    if (!businessId) throw new Error("Select a business first.");
    onSaved(await editIssuedInvoice(businessId, invoice, values));
  };
  return (
    <BillDialog title="Edit invoice" onClose={close}>
      <p className="-mt-2 mb-6 body-sm text-(--color-text-body)">
        {invoice.number} · Current total{" "}
        {billMoney(invoice.total, invoice.currency)}
      </p>
      <form
        className="space-y-6"
        onSubmit={(event) => void handleSubmit(submit(save))(event)}
      >
        <fieldset disabled={busy} className="space-y-6">
          <Controller
            name="amount"
            control={control}
            rules={{
              required: "Enter the new total",
              validate: {
                amount: validInvoiceAmount,
                changed: (value) =>
                  !sameCents(bareAmount(value), invoice.total) ||
                  "Enter a total different from the current one",
              },
            }}
            render={({ field }) => (
              <Input
                {...field}
                label={`New total (${invoice.currency})`}
                amount
                errorMessage={errors.amount?.message}
              />
            )}
          />
          <Textarea
            label="Reason for change"
            rows={4}
            maxLength={1000}
            placeholder="This is shown on the invoice"
            {...register("reason", {
              validate: (value) =>
                value.trim() !== "" || "Add a reason for this change",
            })}
            errorMessage={errors.reason?.message}
          />
        </fieldset>
        <p className="body-xs text-(--color-text-caption)">
          The invoice keeps its number and due date. The difference is added as
          an adjustment line, and the contractor sees the updated invoice.
        </p>
        <BillFormActions
          busy={busy}
          error={error}
          submitLabel="Save changes"
          busyLabel="Saving..."
          onCancel={close}
        />
      </form>
    </BillDialog>
  );
}
