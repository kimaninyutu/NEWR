import { useState } from "react";
import Button from "@/components/shared/form/button";
import Textarea from "@/components/shared/form/textarea";
import { DownloadDocsIcon } from "@/components/shared/icons";
import { BillDialog, Status } from "../shared/components";
import { billDate, billMoney, billLabel } from "../shared/read-formatters";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import type { ContractorItem } from "@/utils/lib/types/contractor-bills.types";

export function InvoiceItemDialog({
  item,
  onClose,
  onApprove,
  onReject,
  canDecide,
}: {
  item: ContractorItem;
  onClose: () => void;
  onApprove: () => Promise<void>;
  onReject: () => void;
  canDecide: boolean;
}) {
  const mutation = useGuardedMutation();
  return (
    <BillDialog
      title="Invoice item"
      onClose={() => {
        if (!mutation.busy) onClose();
      }}
    >
      <section className="overflow-hidden rounded-md bg-(--color-secondary)/30">
        <h3 className="border-b border-(--color-secondary) px-4 py-4 body-sm-medium">
          Details
        </h3>
        <dl>
          {[
            ["Type", billLabel(item.type)],
            ["Currency", item.currency],
            ["Amount", billMoney(item.amount, item.currency)],
            ["Date", billDate(item.item_date)],
            ["Description", item.description || "-"],
            ["Recurring payment", item.recurring ? "Yes" : "No"],
            ["Date Submitted", billDate(item.created_at)],
            ["Status", billLabel(item.status)],
          ].map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[1fr_1.2fr] gap-4 border-b border-(--color-secondary) px-4 py-3 last:border-0"
            >
              <dt className="body-xs text-(--color-text-caption)">{label}</dt>
              <dd className="break-words text-right body-xs">
                {label === "Status" ? <Status value={value} /> : value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      {!!item.attachments.length && (
        <>
          <h3 className="mb-3 mt-6 body-xs">Attached file</h3>
          <div className="space-y-3">
            {item.attachments.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 rounded bg-(--color-secondary)/30 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate body-xs">{file.file_name}</p>
                  <p className="mt-1 body-xs text-(--color-text-caption)">
                    {(file.size_bytes / 1024 / 1024).toFixed(1)}MB{" "}
                    {file.file_name.split(".").pop()?.toUpperCase()}
                  </p>
                </div>
                {file.download_url ? (
                  <a
                    href={file.download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Download ${file.file_name}`}
                    className="[&_svg]:size-4"
                  >
                    <DownloadDocsIcon />
                  </a>
                ) : (
                  <span className="body-xs text-(--color-text-caption)">
                    Unavailable
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {mutation.error && (
        <p
          role="alert"
          className="mt-4 whitespace-pre-line body-xs text-(--color-text-error)"
        >
          {mutation.error}
        </p>
      )}
      {canDecide && item.status === "pending" && (
        <div className="mt-6 grid grid-cols-2 gap-6">
          <Button
            size="SMALL"
            disabled={mutation.busy || mutation.uncertain}
            className="border-(--color-text-error) bg-(--color-text-error) text-(--color-surface-primary)"
            onClick={onReject}
          >
            Reject
          </Button>
          <Button
            size="SMALL"
            disabled={mutation.busy || mutation.uncertain}
            onClick={() => void mutation.run(onApprove, () => {})}
          >
            {mutation.busy ? "Approving..." : "Approve"}
          </Button>
        </div>
      )}
      {(item.decision_note || item.removal_reason) && (
        <p className="mt-4 body-xs text-(--color-text-caption)">
          {item.decision_note || item.removal_reason}
        </p>
      )}
    </BillDialog>
  );
}

export function RejectInvoiceItem({
  onClose,
  onReject,
  removing = false,
}: {
  onClose: () => void;
  onReject: (reason: string) => Promise<void>;
  removing?: boolean;
}) {
  const [reason, setReason] = useState("");
  const mutation = useGuardedMutation();
  return (
    <BillDialog
      title={removing ? "Remove invoice item" : "Reject Invoice item"}
      onClose={() => {
        if (!mutation.busy) onClose();
      }}
    >
      <p className="mb-6 body-xs text-(--color-text-caption)">
        {removing
          ? "Remove this item from the current invoice?"
          : "Are you sure you want to reject this invoice item? The contractor will be notified."}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void mutation.run(
            () => onReject(reason.trim()),
            () => {},
          );
        }}
      >
        <Textarea
          name="reason"
          label={removing ? "Reason for removal" : "Reason for rejection"}
          optional={removing}
          rows={4}
          maxLength={1000}
          required={!removing}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          disabled={mutation.busy}
        />
        {mutation.error && (
          <p
            role="alert"
            className="mt-4 whitespace-pre-line body-xs text-(--color-text-error)"
          >
            {mutation.error}
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-6">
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
            disabled={
              mutation.busy ||
              mutation.uncertain ||
              (!removing && !reason.trim())
            }
            className="border-(--color-text-error) bg-(--color-text-error) text-(--color-surface-primary)"
          >
            {mutation.busy ? "Submitting..." : removing ? "Remove" : "Reject"}
          </Button>
        </div>
      </form>
    </BillDialog>
  );
}
