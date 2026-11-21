import { useState } from "react";
import type { Column } from "@/components/shared/table";
import {
  DownloadDocsIcon,
  EyeIcon,
  PenIcon,
  TrashIcon,
} from "@/components/shared/icons";
import type { ContractorInvoice } from "@/utils/lib/types/contractor-bills.types";
import { BillPanel, RowMenu, Status, TextAction } from "../shared/components";
import { BillReadTable } from "../shared/read-components";
import { billDate, billLabel } from "../shared/read-formatters";
import {
  canCancelInvoice,
  canEditIssuedInvoice,
  canVoidInvoice,
  isPaidInvoice,
} from "./invoice-actions";
import EditIssuedInvoiceDialog from "./edit-issued-invoice-dialog";
import VoidInvoiceDialog from "./void-invoice-dialog";
import InvoiceHistoryDialog from "./invoice-history-dialog";

type Dialog =
  | { kind: "edit"; invoice: ContractorInvoice }
  | { kind: "void"; invoice: ContractorInvoice }
  | { kind: "history"; invoice: ContractorInvoice };

// The contract's past invoices, with the corrections each one allows:
// edit an unpaid issued invoice, void (and reissue) it, or read its history.
export default function ContractInvoiceHistory({
  invoices,
  busy,
  onPreview,
  onDownload,
  onCancel,
  onPay,
  onChanged,
}: {
  invoices: ContractorInvoice[];
  /** Another action on the page is running. */
  busy: boolean;
  onPreview: (invoiceId: string) => void;
  onDownload: (invoice: ContractorInvoice) => void;
  onCancel: (invoice: ContractorInvoice) => void;
  onPay: (invoice: ContractorInvoice) => void;
  /** An invoice was changed; the contract should be read again. */
  onChanged: () => void;
}) {
  const [dialog, setDialog] = useState<Dialog>();
  const numberOf = (invoiceId: string) =>
    invoices.find((invoice) => invoice.invoice_id === invoiceId)?.number;
  // The void-and-reissue chain, both ways, opening the linked invoice.
  const link = (label: string, invoiceId: string | null) =>
    invoiceId && (
      <span className="mt-1 block body-xs">
        <TextAction onClick={() => onPreview(invoiceId)}>
          {label} {numberOf(invoiceId) ?? "invoice"}
        </TextAction>
      </span>
    );
  const columns: Column<ContractorInvoice>[] = [
    {
      header: "Invoice ID",
      render: (invoice) => (
        <>
          {invoice.number || "Not issued"}
          {invoice.version > 1 && (
            <span
              className="ml-2 rounded bg-(--color-secondary) px-1.5 py-0.5 body-xs text-(--color-text-caption)"
              title={`Edited, now version ${invoice.version}`}
            >
              v{invoice.version}
            </span>
          )}
        </>
      ),
    },
    {
      header: "Payment Period",
      render: (invoice) =>
        `${billDate(invoice.period_start)} - ${billDate(invoice.period_end)}`,
    },
    {
      header: "Status",
      render: (invoice) => (
        <>
          <Status value={billLabel(invoice.display_status)} />
          {link("Replaced by", invoice.replaced_by_invoice_id)}
          {link("Replaces", invoice.replaces_invoice_id)}
        </>
      ),
    },
    {
      header: "",
      render: (invoice) => (
        <RowMenu
          label={`Actions for ${invoice.number || "invoice"}`}
          actions={[
            {
              label: "View Invoice",
              icon: <EyeIcon />,
              onClick: () => onPreview(invoice.invoice_id),
            },
            {
              label: "Download Invoice",
              icon: <DownloadDocsIcon />,
              onClick: () => onDownload(invoice),
            },
            ...(busy
              ? []
              : [
                  ...(canEditIssuedInvoice(invoice)
                    ? [
                        {
                          label: "Edit Invoice",
                          icon: <PenIcon />,
                          onClick: () => setDialog({ kind: "edit", invoice }),
                        },
                      ]
                    : []),
                  ...(canVoidInvoice(invoice)
                    ? [
                        {
                          label: isPaidInvoice(invoice)
                            ? "Void and Reissue"
                            : "Void Invoice",
                          icon: <TrashIcon />,
                          onClick: () => setDialog({ kind: "void", invoice }),
                        },
                      ]
                    : []),
                  ...(canCancelInvoice(invoice)
                    ? [
                        {
                          label: "Cancel Invoice",
                          icon: <TrashIcon />,
                          onClick: () => onCancel(invoice),
                        },
                      ]
                    : []),
                ]),
            {
              label: "View History",
              onClick: () => setDialog({ kind: "history", invoice }),
            },
          ]}
        />
      ),
    },
  ];
  const close = () => setDialog(undefined);
  return (
    <BillPanel>
      <h2 className="mb-5 body-sm-medium">Invoice history</h2>
      <BillReadTable
        rows={invoices}
        columns={columns}
        loading={false}
        onRetry={onChanged}
        keyExtractor={(invoice) => invoice.invoice_id}
        emptyTitle="No invoices yet"
        emptyDescription="Previous invoices will appear here."
      />
      {dialog?.kind === "edit" && (
        <EditIssuedInvoiceDialog
          invoice={dialog.invoice}
          onClose={close}
          onSaved={() => {
            close();
            onChanged();
          }}
        />
      )}
      {dialog?.kind === "void" && (
        <VoidInvoiceDialog
          invoice={dialog.invoice}
          onClose={(changed) => {
            close();
            if (changed) onChanged();
          }}
          onPay={onPay}
        />
      )}
      {dialog?.kind === "history" && (
        <InvoiceHistoryDialog invoice={dialog.invoice} onClose={close} />
      )}
    </BillPanel>
  );
}
