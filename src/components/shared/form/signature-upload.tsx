import { useId, useState, type DragEvent } from "react";
import { cn } from "@/utils/utils";
import { SIGNATURE_UPLOAD_ACCEPT } from "@/utils/hooks/useSignature";

interface SignatureUploadProps {
  uploaded: string | null;
  processing: boolean;
  error: string;
  onFile: (file: File | undefined) => void;
  className?: string;
}

/** Pick or drop an image of a signature; shows the cleaned-up PNG once processed. */
export default function SignatureUpload({
  uploaded,
  processing,
  error,
  onFile,
  className,
}: SignatureUploadProps) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    onFile(event.dataTransfer.files[0]);
  };

  return (
    <div className={cn("flex flex-col justify-center p-3", className)}>
      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-dashed text-center",
          dragging
            ? "border-(--color-text-active) bg-(--color-secondary)/40"
            : "border-(--color-secondary)",
        )}
      >
        {uploaded ? (
          <>
            <img
              src={uploaded}
              alt="Uploaded signature"
              className="min-h-0 w-full flex-1 object-contain"
            />
            <span className="pb-2 body-xs text-(--color-text-caption)">
              Click or drop to replace
            </span>
          </>
        ) : (
          <>
            <span className="body-sm-medium text-(--color-text-active)">
              {processing ? "Processing…" : "Upload signature image"}
            </span>
            <span className="body-xs text-(--color-text-caption)">
              PNG, JPG or WebP, up to 5 MB. Use a clear image on a white background.
            </span>
          </>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept={SIGNATURE_UPLOAD_ACCEPT}
        disabled={processing}
        className="hidden"
        onChange={(event) => {
          onFile(event.target.files?.[0]);
          // Allow choosing the same file again after clearing.
          event.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="mt-2 body-xs text-(--color-text-error)">
          {error}
        </p>
      )}
    </div>
  );
}
