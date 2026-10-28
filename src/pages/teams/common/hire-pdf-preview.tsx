import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import { SpinnerIcon } from "@/components/shared/icons";
import { useHirePdf } from "../hooks/use-hire-pdf";

export default function HirePdfPreview({
  hireId,
  businessId,
  kind,
  onClose,
}: {
  hireId: string;
  businessId: string;
  kind: "agreement" | "upload";
  onClose: () => void;
}) {
  const pdf = useHirePdf(hireId, businessId, kind);
  return (
    <Modal isOpen onClose={onClose} className="max-w-5xl p-5">
      <div role="dialog" aria-modal="true" aria-label="Agreement preview">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="body-md-medium">Agreement preview</h2>
          <button
            type="button"
            aria-label="Close preview"
            onClick={onClose}
            className="p-2 text-xl"
          >
            ×
          </button>
        </div>
        {pdf.loading && (
          <div role="status" className="flex h-64 items-center justify-center">
            <SpinnerIcon />
            <span className="sr-only">Loading agreement</span>
          </div>
        )}
        {pdf.error && (
          <div role="alert" className="space-y-4">
            <p>{pdf.error}</p>
            <Button onClick={pdf.retry}>Try again</Button>
          </div>
        )}
        {pdf.url && (
          <iframe
            title="Contractor agreement"
            src={pdf.url}
            className="h-[75vh] w-full"
          />
        )}
      </div>
    </Modal>
  );
}
