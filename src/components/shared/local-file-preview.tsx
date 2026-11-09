import { useEffect, useState } from "react";
import Modal from "@/components/shared/modal";

/**
 * Previews a file that is still on the user's device (not uploaded yet).
 * PDFs and images render inline; other types (e.g. Word) can't be shown by the
 * browser, so we offer to open/download them instead.
 */
export default function LocalFilePreview({
  file,
  onClose,
}: {
  file: File;
  onClose: () => void;
}) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    // The object URL must be created and revoked together (StrictMode mounts
    // twice), so it lives in an effect rather than useMemo.
    const objectUrl = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const isPdf = file.type === "application/pdf";
  const isImage = file.type.startsWith("image/");

  return (
    <Modal isOpen onClose={onClose} className="max-w-5xl p-5">
      <div role="dialog" aria-modal="true" aria-label="Agreement preview">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="truncate body-md-medium">{file.name}</h2>
          <button
            type="button"
            aria-label="Close preview"
            onClick={onClose}
            className="p-2 text-xl"
          >
            ×
          </button>
        </div>
        {url && isPdf && (
          <iframe
            title="Agreement document"
            src={url}
            className="h-[75vh] w-full"
          />
        )}
        {url && isImage && (
          <img
            src={url}
            alt={file.name}
            className="mx-auto max-h-[75vh] object-contain"
          />
        )}
        {url && !isPdf && !isImage && (
          <div className="space-y-4 py-10 text-center body-sm">
            <p>This file type can't be previewed in the browser.</p>
            <a
              href={url}
              download={file.name}
              className="inline-block rounded bg-[#3C329D] px-5 py-2 text-white"
            >
              Download to view
            </a>
          </div>
        )}
      </div>
    </Modal>
  );
}
