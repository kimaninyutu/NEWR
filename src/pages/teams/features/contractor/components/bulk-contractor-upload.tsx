import Button from "@/components/shared/form/button";
import FileInput from "@/components/shared/form/file-input";
import { CloseIcon } from "@/components/shared/icons";
import { PAY_RATE_HINT } from "../bulk-contractors";

export default function BulkContractorUpload({
  file,
  onChange,
  onDownloadTemplate,
  error,
  uploadedFileName,
  downloading = false,
  disabled = false,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  onDownloadTemplate: () => void;
  error?: string;
  uploadedFileName?: string;
  downloading?: boolean;
  disabled?: boolean;
}) {
  return (
    <section className="space-y-8 bg-(--color-surface-primary) p-6 body-sm text-(--color-text-body)">
      <div>
        <h2 className="body-sm-semibold">Empty CSV File</h2>
        <p className="mb-3 mt-1 body-xs text-(--color-text-caption)">
          Download the template and fill it then upload it below
        </p>
        <p className="mb-3 body-xs text-(--color-text-caption)">
          {PAY_RATE_HINT}
        </p>
        <div className="flex items-center justify-center gap-4 rounded-lg bg-(--color-secondary)/30 p-5">
          <Button
            type="button"
            size="SMALL"
            onClick={onDownloadTemplate}
            disabled={downloading || disabled}
            className="flex items-center justify-center"
          >
            {downloading ? "Downloading…" : "Download CSV template"}
          </Button>
        </div>
      </div>
      <div>
        <h2 className="body-sm-semibold">Import CSV</h2>
        <p className="mb-2 mt-1 body-xs text-(--color-text-caption)">
          Add your contractors CSV file here
        </p>
        {file || uploadedFileName ? (
          <div className="flex items-center justify-between gap-4 rounded-lg bg-(--color-secondary)/30 p-5">
            <div className="min-w-0">
              <p className="truncate">{file?.name ?? uploadedFileName}</p>
              <p className="mt-1 body-xs text-(--color-text-caption)">
                {file ? `${(file.size / 1024).toFixed(1)}KB CSV` : "CSV"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Remove CSV file"
              onClick={() => onChange(null)}
              disabled={disabled}
            >
              <CloseIcon color="var(--color-text-error)" />
            </button>
          </div>
        ) : (
          <FileInput
            name="contractor_csv"
            disabled={disabled}
            accept=".csv"
            formatHint="CSV (max 1MB)"
            maxSizeBytes={1024 * 1024}
            onChange={(files) => onChange(files?.[0] ?? null)}
            errorMessage={error}
          />
        )}
      </div>
      {(file || uploadedFileName) && error && (
        <p role="alert" className="body-xs text-(--color-text-error)">
          {error}
        </p>
      )}
    </section>
  );
}
