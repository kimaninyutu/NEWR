import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import { useHirePdf } from "../hooks/use-hire-pdf";
import { LoadingState } from "@/components/shared/rolla-loader";

export default function HirePdfPreview({
  hireId,
  businessId,
  kind,
  previewData,
  onClose,
}: {
  hireId?: string | null;
  businessId: string;
  kind: "agreement" | "upload";
  previewData?: Record<string, unknown>;
  onClose: () => void;
}) {
  const pdf = useHirePdf(hireId ?? null, businessId, kind, previewData);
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
          <LoadingState label="Loading agreement" className="h-64" />
        )}
        {pdf.error && (
          <div role="alert" className="space-y-4">
            <p>{pdf.error}</p>
            <Button onClick={pdf.retry}>Try again</Button>
          </div>
        )}
        {pdf.url && (
          <iframe
            title="Agreement document"
            src={pdf.url}
            className="h-[75vh] w-full"
          />
        )}
      </div>
    </Modal>
  );
}
