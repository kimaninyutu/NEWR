import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";
import Button from "@/components/shared/form/button";
import Toggle from "@/components/shared/toggle";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type {
  ContractorInvoice,
  InvoiceHistoryEvent,
  VoidInvoiceResult,
} from "@/utils/lib/types/contractor-bills.types";
import { BillDialog, BillFormActions } from "../shared/components";
import { billMoney } from "../shared/read-formatters";
import {
  bareAmount,
  invoiceResource,
  isPaidInvoice,
  validInvoiceAmount,
  voidInvoice,
} from "./invoice-actions";
import { useContractorRead } from "../shared/use-contractor-read";
import { useDialogSubmit } from "@/api/hooks/use-dialog-submit";

interface Values {
  reason: string;
  reissue: boolean;
  amount: string;
}
const FIELDS = ["reason", "amount"] as const;

// Voids an invoice, optionally replacing it with a new one in the same call.
// A paid invoice can only be voided with a replacement: what was collected for
// the period carries over as a credit, so only an increase is left to pay, and
// any extra comes off the contractor's next invoice.
export default function VoidInvoiceDialog({
  invoice,
  onClose,
  onPay,
}: {
  invoice: ContractorInvoice;
  /** `changed` is true once the invoice was voided. */
  onClose: (changed: boolean) => void;
  onPay: (replacement: ContractorInvoice) => void;
}) {
  const businessId = useSelector(selectBusinessId);
  const paid = isPaidInvoice(invoice);
  const [result, setResult] = useState<VoidInvoiceResult>();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: { reason: "", reissue: paid, amount: "" },
  });
  const { busy, error, submit } = useDialogSubmit(setError, FIELDS);
  const reissue = useWatch({ control, name: "reissue" });
  const close = () => {
    if (!busy) onClose(false);
  };
  const save = async (values: Values) => {
    if (!businessId) throw new Error("Select a business first.");
    setResult(await voidInvoice(businessId, invoice, values));
  };
  if (result)
    return (
      <VoidResult result={result} onClose={() => onClose(true)} onPay={onPay} />
    );
  return (
    <BillDialog
      title={paid ? "Void and reissue invoice" : "Void invoice"}
      onClose={close}
    >
      <p className="-mt-2 mb-6 body-sm text-(--color-text-body)">
        {invoice.number} · Total {billMoney(invoice.total, invoice.currency)}
      </p>
      <form
        className="space-y-6"
        onSubmit={(event) => void handleSubmit(submit(save))(event)}
      >
        <fieldset disabled={busy} className="space-y-6">
          <Textarea
            label="Reason"
            rows={3}
            maxLength={1000}
            placeholder="Why is this invoice being voided?"
            {...register("reason", {
              validate: (value) =>
                value.trim() !== "" || "Add a reason for voiding",
            })}
            errorMessage={errors.reason?.message}
          />
          {paid ? (
            <p className="body-xs text-(--color-text-caption)">
              This invoice is paid, so it can only be voided with a replacement.
              The amount already paid is credited to the new invoice, and
              anything above the new total comes off the contractor&apos;s next
              invoice.
            </p>
          ) : (
            <Controller
              name="reissue"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between gap-4 body-sm">
                  <span>Issue a replacement invoice</span>
                  <Toggle
                    checked={field.value}
                    onChange={field.onChange}
                    label="Issue a replacement invoice"
                  />
                </div>
              )}
            />
          )}
          {reissue && (
            <Controller
              name="amount"
              control={control}
              rules={{
                validate: (value) =>
                  !bareAmount(value) || validInvoiceAmount(value),
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  label={`Replacement total (${invoice.currency})`}
                  optional
                  amount
                  placeholder={`Leave empty to keep ${billMoney(invoice.total, invoice.currency)}`}
                  errorMessage={errors.amount?.message}
                />
              )}
            />
          )}
        </fieldset>
        <BillFormActions
          busy={busy}
          error={error}
          submitLabel={reissue ? "Void and reissue" : "Void invoice"}
          busyLabel="Voiding..."
          onCancel={close}
        />
      </form>
    </BillDialog>
  );
}

function VoidResult({
  result: { invoice, replacement },
  onClose,
  onPay,
}: {
  result: VoidInvoiceResult;
  onClose: () => void;
  onPay: (replacement: ContractorInvoice) => void;
}) {
  const due = replacement ? Number(replacement.balance_due) : 0;
  const credited = replacement
    ? Number(replacement.credited_amount) > 0
    : false;
  return (
    <BillDialog
      title={replacement ? "Invoice replaced" : "Invoice voided"}
      onClose={onClose}
    >
      <dl className="space-y-3 rounded bg-(--color-secondary)/30 p-4 body-xs">
        {(
          [
            ["Voided invoice", invoice.number],
            ...(replacement
              ? [
                  ["New invoice", replacement.number],
                  [
                    "New total",
                    billMoney(replacement.total, replacement.currency),
                  ],
                  ...(credited
                    ? [
                        [
                          "Credit from the original",
                          billMoney(
                            replacement.credited_amount,
                            replacement.currency,
                          ),
                        ],
                      ]
                    : []),
                  [
                    "Balance due",
                    billMoney(replacement.balance_due, replacement.currency),
                  ],
                ]
              : []),
          ] as [string, string | null][]
        ).map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-(--color-text-caption)">{label}</dt>
            <dd className="text-right body-xs-medium">{value ?? "-"}</dd>
          </div>
        ))}
      </dl>
      {credited && !due && (
        <p className="mt-4 body-xs text-(--color-text-caption)">
          The credit covers the new total, so nothing is left to pay.
          {replacement && <CarriedCredit replacement={replacement} />}
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-6">
        <Button
          size="SMALL"
          color="WHITE"
          className={due > 0 ? "" : "col-span-2"}
          onClick={onClose}
        >
          Close
        </Button>
        {replacement && due > 0 && (
          <Button size="SMALL" onClick={() => onPay(replacement)}>
            Pay balance
          </Button>
        )}
      </div>
    </BillDialog>
  );
}

// What was collected beyond the replacement's total. The backend caps the
// replacement's credit at its total and keeps the rest on the contract, so the
// amount is only recorded as `carried_credit` on its `reissued` history event.
// Nothing is added while that loads or if it fails: the rest still reads right.
function CarriedCredit({ replacement }: { replacement: ContractorInvoice }) {
  const { data } = useContractorRead<{ events: InvoiceHistoryEvent[] }>(
    invoiceResource(replacement.hire_id, replacement.invoice_id, "history"),
  );
  const carried = data?.events
    .find((event) => event.action === "reissued")
    ?.changes.find((change) => change.field === "carried_credit")?.after;
  if (!carried || !Number(carried)) return null;
  return ` The remaining ${billMoney(carried, replacement.currency)} comes off the contractor's next invoice automatically.`;
}
