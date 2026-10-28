import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import InvoiceTemplateOne from "@/pages/invoices/invoice/components/invoice-templates/invoice-template-one";
import type { BillContract, BillInvoice } from "./types";
import { invoiceData, downloadBillInvoice } from "./invoice-document";

export default function BillInvoicePreview({
  invoice,
  contract,
  onClose,
}: {
  invoice: BillInvoice;
  contract: BillContract;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} className="max-w-[820px] rounded-[3px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Invoice ${invoice.id}`}
        className="max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-end gap-4 px-5 pt-4">
          <Button
            size="SMALL"
            color="WHITE"
            onClick={() => downloadBillInvoice(invoice, contract)}
          >
            Download Invoice
          </Button>
          <Button size="SMALL" color="TRANSPARENT" onClick={onClose}>
            Close
          </Button>
        </div>
        <InvoiceTemplateOne data={invoiceData(invoice, contract)} />
      </div>
    </Modal>
  );
}
