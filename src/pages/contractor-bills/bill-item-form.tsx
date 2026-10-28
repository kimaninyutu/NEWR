import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import {
  isValidDateStr,
  isPositiveDecimal,
} from "@/utils/lib/form-validation/employee-company-validation";
import { BillDialog } from "./components";

import type { BillItem, Currency } from "./types";

export type BillItemFormMode = "adjustment" | "oneoff" | "task";
const schema = z.object({
  currency: z.enum(["CAD", "USD", "GBP", "NGN"]),
  amount: z
    .string()
    .refine(isPositiveDecimal, "Enter an amount greater than zero"),
  date: z.string(),
  description: z.string().trim().min(1, "Description is required").max(5000),
  recurring: z.boolean(),
});
type Values = z.infer<typeof schema>;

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

export default function BillItemForm({
  mode,
  onClose,
  onAdd,
  currency,
}: {
  mode: BillItemFormMode;
  currency: Currency;
  onClose: () => void;
  onAdd: (
    item: Omit<BillItem, "id" | "contractId" | "submittedDate" | "status">,
  ) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const title =
    mode === "adjustment"
      ? "Add item to Invoice"
      : mode === "oneoff"
        ? "Add One-off payment"
        : "Add task";
  const methods = useForm<Values>({
    mode: "onChange",
    resolver: zodResolver(
      schema.superRefine((values, context) => {
        if (mode !== "oneoff" && values.currency !== currency)
          context.addIssue({
            code: "custom",
            path: ["currency"],
            message: `Choose ${currency} for this contract`,
          });
        if (mode !== "oneoff" && !isValidDateStr(values.date))
          context.addIssue({
            code: "custom",
            path: ["date"],
            message: "Choose a valid date",
          });
      }),
    ),
    defaultValues: {
      currency,
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      description: "",
      recurring: mode !== "task",
    },
  });
  const {
    register,
    control,
    formState: { errors },
  } = methods;
  return (
    <BillDialog title={title} onClose={onClose}>
      <form
        className="space-y-6"
        onSubmit={methods.handleSubmit((values) =>
          onAdd({
            currency: values.currency,
            amount: Number(values.amount.replace(/,/g, "")),
            date: values.date,
            description: values.description,
            recurring: mode === "adjustment" && values.recurring,
            includeInMassPayment: mode === "oneoff" && values.recurring,
            type:
              mode === "task"
                ? "Pay as you go"
                : mode === "oneoff"
                  ? "One-off"
                  : "Bonus",
            file: file ?? undefined,
          }),
        )}
      >
        {mode === "adjustment" && (
          <Select
            name="adjustment_type"
            label="Type of Adjustment"
            optional
            options={[{ label: "Bonus", value: "bonus" }]}
            value="bonus"
            onChange={() => {}}
          />
        )}
        <Controller
          name="currency"
          control={control}
          render={({ field }) => (
            <Select
              label="Currency"
              errorMessage={errors.currency?.message}
              optional
              options={["CAD", "USD", "GBP", "NGN"].map((value) => ({
                label: value,
                value,
              }))}
              {...field}
            />
          )}
        />
        <Controller
          name="amount"
          control={control}
          render={({ field }) => (
            <Input
              label="Amount"
              optional
              placeholder="1,200"
              amount
              errorMessage={errors.amount?.message}
              {...field}
            />
          )}
        />
        {mode !== "oneoff" && (
          <Input
            label="Date"
            optional
            type="date"
            errorMessage={errors.date?.message}
            {...register("date")}
          />
        )}
        <Textarea
          label="Description"
          optional
          rows={4}
          placeholder="Enter Description"
          errorMessage={errors.description?.message}
          {...register("description")}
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
                <span>
                  {mode === "adjustment"
                    ? "Make this a recurring item"
                    : "Add this to my next mass payment"}
                </span>
                <Toggle
                  checked={field.value}
                  onChange={field.onChange}
                  label={
                    mode === "adjustment"
                      ? "Make this a recurring item"
                      : "Add this to my next mass payment"
                  }
                />
              </div>
            )}
          />
        )}
        <div className="grid grid-cols-2 gap-6">
          <Button size="SMALL" color="WHITE" onClick={onClose}>
            Cancel
          </Button>
          <Button size="SMALL" type="submit">
            {mode === "task" ? "Submit task" : "Add Item"}
          </Button>
        </div>
      </form>
    </BillDialog>
  );
}
