import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Button from "@/components/shared/form/button";
import Textarea from "@/components/shared/form/textarea";
import { DownloadDocsIcon } from "@/components/shared/icons";
import { BillDialog, Status } from "./components";
import { amount, date } from "./formatters";
import type { BillItem } from "./types";

export function InvoiceItemDialog({
  item,
  onClose,
  onApprove,
  onReject,
}: {
  item: BillItem;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const download = () => {
    if (!item.file) return;
    const url = URL.createObjectURL(item.file);
    const link = document.createElement("a");
    link.href = url;
    link.download = item.file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <BillDialog title="Invoice item" onClose={onClose}>
      <section className="overflow-hidden rounded-md bg-(--color-secondary)/30">
        <h3 className="border-b border-(--color-secondary) px-4 py-4 body-sm-medium">
          Details
        </h3>
        <dl>
          {[
            ["Type", item.type === "Expense" ? "Expenses" : item.type],
            ["Currency", item.currency],
            ["Amount", amount(item.amount)],
            ["Date", date(item.date, "dd/MMM/yyyy")],
            ["Description", item.description],
            ["Reoccurring payment", item.recurring ? "Yes" : "No"],
            ["Date Submitted", date(item.submittedDate)],
            ["Status", item.status],
          ].map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[1fr_1.2fr] gap-4 border-b border-(--color-secondary) px-4 py-3 last:border-0"
            >
              <dt className="body-xs text-(--color-text-caption)">{label}</dt>
              <dd className="text-right body-xs">
                {label === "Status" ? <Status value={value} /> : value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <h3 className="mb-3 mt-6 body-xs">Attached file</h3>
      <div className="flex items-center justify-between gap-4 rounded bg-(--color-secondary)/30 p-4">
        <div className="min-w-0">
          <p className="truncate body-xs">
            {item.file?.name ?? "Equipment purchase receipt.pdf"}
          </p>
          <p className="mt-1 body-xs text-(--color-text-caption)">
            {item.file
              ? `${(item.file.size / 1024 / 1024).toFixed(1)}MB PDF`
              : "1.8MB PDF"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Download attached file"
          disabled={!item.file}
          onClick={download}
          className="[&_svg]:size-4"
        >
          <DownloadDocsIcon />
        </button>
      </div>
      {item.status === "Pending" && (
        <div className="mt-6 grid grid-cols-2 gap-6">
          <Button
            size="SMALL"
            className="border-(--color-text-error) bg-(--color-text-error) text-(--color-surface-primary)"
            onClick={onReject}
          >
            Reject
          </Button>
          <Button size="SMALL" onClick={onApprove}>
            Approve
          </Button>
        </div>
      )}
      {item.rejectionReason && (
        <p className="mt-4 body-xs text-(--color-text-caption)">
          {item.rejectionReason}
        </p>
      )}
    </BillDialog>
  );
}

const rejectionSchema = z.object({
  reason: z.string().trim().min(1, "Enter a reason for rejection").max(5000),
});
export function RejectInvoiceItem({
  onClose,
  onReject,
}: {
  onClose: () => void;
  onReject: (reason: string) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    resolver: zodResolver(rejectionSchema),
    defaultValues: { reason: "" },
  });
  return (
    <BillDialog title="Reject Invoice item" onClose={onClose}>
      <p className="mb-6 body-xs text-(--color-text-caption)">
        Are you sure you want to reject this invoice item? This will prompt the
        employee to reupload the item
      </p>
      <form onSubmit={handleSubmit((values) => onReject(values.reason))}>
        <Textarea
          label="Reason for rejection"
          optional
          placeholder="John Smith"
          rows={4}
          errorMessage={errors.reason?.message}
          {...register("reason")}
        />
        <div className="mt-6 grid grid-cols-2 gap-6">
          <Button size="SMALL" color="WHITE" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="SMALL"
            type="submit"
            className="border-(--color-text-error) bg-(--color-text-error) text-(--color-surface-primary)"
          >
            Reject
          </Button>
        </div>
      </form>
    </BillDialog>
  );
}
