import Button from "@/components/shared/form/button";
import { BillDialog } from "../shared/components";
import { BillReadError } from "../shared/read-components";
import { useContractorRead } from "../shared/use-contractor-read";
import { billHireResource } from "@/api/services/contractor-bills.service";
import { LoadingState } from "@/components/shared/rolla-loader";

export default function BillInvoicePreview({
  hireId,
  invoiceId,
  onClose,
}: {
  hireId: string;
  invoiceId: string;
  onClose: () => void;
}) {
  const read = useContractorRead<{ url: string }>(
    billHireResource(hireId, `invoices/${encodeURIComponent(invoiceId)}/pdf`),
  );
  return (
    <BillDialog title="Invoice" onClose={onClose} className="max-w-[820px]">
      {read.loading ? (
        <LoadingState label="Loading invoice" className="h-80" />
      ) : read.error ? (
        <BillReadError error={read.error} onRetry={read.reload} />
      ) : read.data?.url ? (
        <>
          <iframe
            src={read.data.url}
            title="Invoice PDF"
            className="h-[55vh] w-full border-0"
          />
          <a
            href={read.data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block body-sm text-(--color-text-active)"
          >
            Open or download invoice
          </a>
        </>
      ) : (
        <p className="body-sm">Invoice PDF is unavailable.</p>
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
