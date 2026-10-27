import FileInput from "@/components/shared/form/file-input";
import { CloseIcon } from "@/components/shared/icons";

export default function BulkContractorUpload({
  file,
  onChange,
  onDownloadTemplate,
  error,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  onDownloadTemplate: () => void;
  error?: string;
}) {
  return (
    <section className="space-y-8 bg-(--color-surface-primary) p-6 body-sm text-(--color-text-body)">
      <div>
        <h2 className="body-sm-semibold">Empty CSV File</h2>
        <p className="mb-3 mt-1 body-xs text-(--color-text-caption)">
          Download the template and fill it then upload it below
        </p>
        <div className="flex items-center justify-between gap-4 rounded-lg bg-(--color-secondary)/30 p-5">
          <span>Contracts Templates</span>
          <button
            type="button"
            className="text-(--color-text-active)"
            onClick={onDownloadTemplate}
          >
            Download
          </button>
        </div>
      </div>
      <div>
        <h2 className="body-sm-semibold">Upload CSV</h2>
        <p className="mb-2 mt-1 body-xs text-(--color-text-caption)">
          Add your contractors file here
        </p>
        {file ? (
          <div className="flex items-center justify-between gap-4 rounded-lg bg-(--color-secondary)/30 p-5">
            <div className="min-w-0">
              <p className="truncate">{file.name}</p>
              <p className="mt-1 body-xs text-(--color-text-caption)">
                {(file.size / 1024).toFixed(1)}KB CSV
              </p>
            </div>
            <button
              type="button"
              aria-label="Remove CSV file"
              onClick={() => onChange(null)}
            >
              <CloseIcon color="var(--color-text-error)" />
            </button>
          </div>
        ) : (
          <FileInput
            name="contractor_csv"
            accept=".csv"
            formatHint="CSV (max 5MB)"
            maxSizeBytes={5 * 1024 * 1024}
            onChange={(files) => onChange(files?.[0] ?? null)}
            errorMessage={error}
          />
        )}
      </div>
    </section>
  );
}
