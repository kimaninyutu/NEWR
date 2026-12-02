import Button from "@/components/shared/form/button";
import { LoadingState } from "@/components/shared/rolla-loader";
import type {
  ContractorInvoice,
  InvoiceHistoryAction,
  InvoiceHistoryEvent,
} from "@/utils/lib/types/contractor-bills.types";
import { BillDialog } from "../shared/components";
import { BillEmpty } from "../shared/read-components";
import { ReadError } from "@/components/shared/read-error";
import { billDateTime, billLabel, billMoney } from "../shared/read-formatters";
import { useContractorRead } from "../shared/use-contractor-read";
import { invoiceResource } from "./invoice-actions";

const actionLabels: Record<InvoiceHistoryAction, string> = {
  issued: "Issued",
  generated: "Generated",
  prepared: "Prepared before the cycle ended",
  edited: "Edited",
  draft_edited: "Draft edited",
  regenerated: "Repriced",
  cancelled: "Cancelled",
  voided: "Voided",
  reissued: "Reissued",
};
const fieldLabels: Record<string, string> = {
  total: "Total",
  base_amount: "Contract fee",
  credited_amount: "Credit",
  carried_credit: "Credit for next invoices",
  balance_due: "Balance due",
  items_amount: "Items",
  number: "Invoice number",
};
const MONEY_FIELDS = new Set([
  "total",
  "base_amount",
  "credited_amount",
  "carried_credit",
  "balance_due",
  "items_amount",
]);

function formatChange(
  field: string,
  value: string | number | null,
  currency: string,
) {
  if (value === null) return "-";
  if (MONEY_FIELDS.has(field)) return billMoney(value, currency);
  if (field === "status") return billLabel(String(value));
  return String(value);
}

function HistoryEvent({
  event,
  currency,
}: {
  event: InvoiceHistoryEvent;
  currency: string;
}) {
  return (
    <li className="rounded border border-(--color-primary) p-4 body-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="body-xs-medium">
          {actionLabels[event.action] ?? billLabel(event.action)}
          <span className="ml-2 text-(--color-text-caption)">
            v{event.version}
          </span>
        </p>
        <time
          dateTime={event.created_at}
          className="text-(--color-text-caption)"
        >
          {billDateTime(event.created_at)}
        </time>
      </div>
      <p className="mt-1 text-(--color-text-caption)">by {event.actor.name}</p>
      {event.reason && <p className="mt-3">“{event.reason}”</p>}
      {!!event.changes.length && (
        <dl className="mt-3 space-y-1.5">
          {event.changes.map((change) => (
            <div key={change.field} className="flex flex-wrap gap-x-2">
              <dt className="text-(--color-text-caption)">
                {fieldLabels[change.field] ?? billLabel(change.field)}:
              </dt>
              <dd>
                {formatChange(change.field, change.before, currency)} →{" "}
                {formatChange(change.field, change.after, currency)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}

// Who changed an invoice, when, why, and what each change did.
export default function InvoiceHistoryDialog({
  invoice,
  onClose,
}: {
  invoice: ContractorInvoice;
  onClose: () => void;
}) {
  const read = useContractorRead<{ events: InvoiceHistoryEvent[] }>(
    invoiceResource(invoice.hire_id, invoice.invoice_id, "history"),
  );
  const events = read.data?.events ?? [];
  return (
    <BillDialog
      title={`History of ${invoice.number ?? "invoice"}`}
      onClose={onClose}
      className="max-w-[520px]"
    >
      {read.loading ? (
        <LoadingState label="Loading history" className="h-48" />
      ) : read.error ? (
        <ReadError error={read.error} onRetry={read.reload} />
      ) : events.length ? (
        <ol className="space-y-3">
          {events.map((event) => (
            <HistoryEvent
              key={event.event_id}
              event={event}
              currency={invoice.currency}
            />
          ))}
        </ol>
      ) : (
        <BillEmpty
          title="No changes yet"
          description="Edits, voids and reissues will appear here."
        />
      )}
      <Button
        size="SMALL"
        color="WHITE"
        className="mt-6 w-full"
        onClick={onClose}
      >
        Close
      </Button>
    </BillDialog>
  );
}
