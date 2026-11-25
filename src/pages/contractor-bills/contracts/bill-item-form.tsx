import { useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Textarea from "@/components/shared/form/textarea";
import FileInput from "@/components/shared/form/file-input";
import Button from "@/components/shared/form/button";
import Toggle from "@/components/shared/toggle";
import { CloseIcon } from "@/components/shared/icons";
import {
  ACCEPTED_DOCUMENT_MIME_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
} from "@/utils/lib/form-validation/contractor-validation";
import { BillDialog } from "../shared/components";
import { BillReadError } from "../shared/read-components";
import { useContractorRead } from "../shared/use-contractor-read";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import { localDate } from "@/utils/lib/dates";
import {
  contractorBillsService,
  billHireResource,
} from "@/api/services/contractor-bills.service";
import type {
  BillMetadata,
  BillUpload,
  ContractorInvoice,
} from "@/utils/lib/types/contractor-bills.types";

export type BillItemFormMode = "adjustment" | "oneoff" | "task";
export function BillFileField({
  file,
  onChange,
  label,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  label: string;
}) {
  return (
    <div>
      <p className="mb-3 body-xs">{label}</p>
      {file ? (
        <div className="flex items-center justify-between gap-4 rounded-md bg-(--color-secondary)/30 p-4">
          <div className="min-w-0">
            <p className="truncate body-sm">{file.name}</p>
            <p className="mt-1 body-xs text-(--color-text-caption)">
              {(file.size / 1024 / 1024).toFixed(1)}MB{" "}
              {file.name.split(".").pop()?.toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            aria-label="Remove attached file"
            onClick={() => onChange(null)}
          >
            <CloseIcon color="var(--color-text-error)" />
          </button>
        </div>
      ) : (
        <FileInput
          name="bill_attachment"
          accept=".jpg,.jpeg,.png,.pdf"
          acceptedMimeTypes={ACCEPTED_DOCUMENT_MIME_TYPES}
          maxSizeBytes={MAX_DOCUMENT_SIZE_BYTES}
          onChange={(files) => onChange(files?.[0] ?? null)}
        />
      )}
    </div>
  );
}

interface Values {
  type: string;
  currency: string;
  amount: string;
  item_date: string;
  description: string;
  recurring: boolean;
}
export default function BillItemForm({
  mode,
  onClose,
  onSaved,
  currency,
  hireId,
}: {
  mode: BillItemFormMode;
  onClose: () => void;
  onSaved: (result: { invoice: ContractorInvoice; pay_now?: boolean }) => void;
  currency: string;
  hireId: string;
}) {
  const metadata = useContractorRead<BillMetadata>("metadata");
  const mutation = useGuardedMutation();
  const [file, setFile] = useState<File | null>(null);
  const uploads = useRef(new Map<File, BillUpload>());
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: {
      type: mode === "task" ? "other" : "",
      currency,
      amount: "",
      item_date: localDate(),
      description: "",
      recurring: false,
    },
  });
  // Off: a one-off is issued as its own invoice and the pay flow opens.
  const addToNextInvoice = useWatch({ control, name: "recurring" });
  const toggleLabel =
    mode === "adjustment"
      ? "Make this a recurring item"
      : "Add this to the next invoice";
  const title =
    mode === "adjustment"
      ? "Add item to Invoice"
      : mode === "oneoff"
        ? "Add One-off payment"
        : "Add task";
  return (
    <BillDialog
      title={title}
      onClose={() => {
        if (!mutation.busy) onClose();
      }}
    >
      {metadata.error ? (
        <BillReadError error={metadata.error} onRetry={metadata.reload} />
      ) : (
        <form
          className="space-y-6"
          onSubmit={(event) =>
            void handleSubmit((values) =>
              mutation.run(async () => {
                if (!metadata.businessId)
                  throw new Error("Select a business first.");
                const attachments: BillUpload[] = [];
                if (file) {
                  let reference = uploads.current.get(file);
                  if (!reference) {
                    reference = await contractorBillsService.upload(
                      billHireResource(
                        hireId,
                        mode === "oneoff"
                          ? "one-off-payments/presigned-url"
                          : "contract/items/presigned-url",
                      ),
                      file,
                      metadata.businessId,
                    );
                    uploads.current.set(file, reference);
                  }
                  attachments.push(reference);
                }
                const body =
                  mode === "oneoff"
                    ? {
                        amount: values.amount.replaceAll(",", ""),
                        currency,
                        description: values.description,
                        attachments,
                        add_to_next_invoice: values.recurring,
                      }
                    : {
                        // Items take the open cycle's currency; the item
                        // body has no currency field.
                        type: values.type,
                        amount: values.amount.replaceAll(",", ""),
                        description: values.description,
                        item_date: values.item_date,
                        recurring: mode === "adjustment" && values.recurring,
                        attachments,
                      };
                const response = await contractorBillsService.post<{
                  invoice: ContractorInvoice;
                  pay_now?: boolean;
                }>(
                  billHireResource(
                    hireId,
                    mode === "oneoff" ? "one-off-payments" : "contract/items",
                  ),
                  body,
                  metadata.businessId,
                );
                return response.data.data;
              }, onSaved),
            )(event)
          }
        >
          <fieldset
            disabled={mutation.busy || metadata.loading || mutation.uncertain}
            className="space-y-6"
          >
            {mode === "adjustment" && (
              <Controller
                name="type"
                control={control}
                rules={{ required: "Choose an adjustment type" }}
                render={({ field }) => (
                  <Select
                    {...field}
                    label="Type of Adjustment"
                    options={(metadata.data?.invoice_item_types ?? []).map(
                      (item) => ({ value: item.key, label: item.label }),
                    )}
                    errorMessage={errors.type?.message}
                  />
                )}
              />
            )}
            {/* Locked to the contract currency: a one-off issued on its own
                is rejected (422) unless it matches the contract's. */}
            <Controller
              name="currency"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label="Currency"
                  disabled
                  options={[{ value: currency, label: currency }]}
                />
              )}
            />
            <Controller
              name="amount"
              control={control}
              rules={{
                required: "Enter an amount",
                validate: (value) =>
                  (/^\d+(\.\d{1,2})?$/.test(value.replaceAll(",", "")) &&
                    Number(value.replaceAll(",", "")) > 0) ||
                  "Enter a positive amount with at most two decimal places",
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Amount"
                  amount
                  placeholder="1,200"
                  errorMessage={errors.amount?.message}
                />
              )}
            />
            {mode !== "oneoff" && (
              <Input
                label="Date"
                type="date"
                {...register("item_date", { required: "Choose a date" })}
                errorMessage={errors.item_date?.message}
              />
            )}
            <Textarea
              label="Description"
              optional={mode !== "adjustment"}
              rows={4}
              maxLength={1000}
              placeholder={
                mode === "adjustment"
                  ? "Explain the reason for this adjustment"
                  : "Enter Description"
              }
              {...register("description", {
                validate: (value) =>
                  mode !== "adjustment" ||
                  value.trim() !== "" ||
                  "Add a reason for this adjustment",
                maxLength: {
                  value: 1000,
                  message: "Use at most 1000 characters",
                },
              })}
              errorMessage={errors.description?.message}
            />
            <BillFileField
              file={file}
              onChange={setFile}
              label={
                mode === "adjustment"
                  ? "Attach all relevant invoices and receipts"
                  : "Attach all relevant documents"
              }
            />
            {mode !== "task" && (
              <Controller
                name="recurring"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center justify-between gap-4 body-xs">
                    <span>{toggleLabel}</span>
                    <Toggle
                      checked={field.value}
                      onChange={field.onChange}
                      label={toggleLabel}
                    />
                  </div>
                )}
              />
            )}
          </fieldset>
          {mutation.error && (
            <p
              role="alert"
              className="whitespace-pre-line body-xs text-(--color-text-error)"
            >
              {mutation.error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-6">
            <Button
              size="SMALL"
              color="WHITE"
              disabled={mutation.busy}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              size="SMALL"
              type="submit"
              disabled={mutation.busy || mutation.uncertain || metadata.loading}
            >
              {mutation.busy
                ? "Submitting..."
                : mode === "task"
                  ? "Submit task"
                  : mode === "oneoff" && !addToNextInvoice
                    ? "Add and pay now"
                    : "Add Item"}
            </Button>
          </div>
        </form>
      )}
    </BillDialog>
  );
}
