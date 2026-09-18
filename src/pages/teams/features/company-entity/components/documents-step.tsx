import { useState } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import {
  MAX_ONBOARDING_DOCUMENTS,
  type EmployeeCompanyFullType,
} from "@/utils/lib/form-validation/employee-company-validation";
import {
  ACCEPTED_DOCUMENT_MIME_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
} from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import FileInput from "@/components/shared/form/file-input";
import { PlusIcon, CloseIcon } from "@/components/shared/icons";
import { cn } from "@/utils/utils";

type DocType = "file" | "link";

interface DraftState {
  name: string;
  type: DocType;
  file: File | null;
  link: string;
}

const emptyDraft: DraftState = {
  name: "",
  type: "file",
  file: null,
  link: "",
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
};

const fileExtLabel = (fileName: string) =>
  fileName.split(".").pop()?.toUpperCase() ?? "FILE";

const RadioOption = ({
  label,
  checked,
  onSelect,
}: {
  label: string;
  checked: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    onClick={onSelect}
    className="flex items-center gap-2 cursor-pointer">
    <span
      className={cn(
        "w-5 h-5 my-3 rounded-full flex items-center justify-center shrink-0 transition-colors",
        checked ? "bg-[#3C329D] p-1" : "border-[#8EA6EB] border",
      )}>
      {checked && <span className="w-2 h-2 rounded-full bg-white" />}
    </span>
    <span className="text-sm text-[#363146]">{label}</span>
  </button>
);

const DocumentsStep = () => {
  const { control } = useFormContext<EmployeeCompanyFullType>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "documents",
  });

  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState<DraftState>(emptyDraft);
  const [errors, setErrors] = useState<{
    name?: string;
    file?: string;
    link?: string;
  }>({});

  const openForm = () => {
    setDraft(emptyDraft);
    setErrors({});
    setIsAdding(true);
  };

  const closeForm = () => {
    setIsAdding(false);
    setDraft(emptyDraft);
    setErrors({});
  };

  const handleUpload = () => {
    const nextErrors: typeof errors = {};
    if (!draft.name.trim()) nextErrors.name = "Document name is required";
    if (draft.type === "file" && !draft.file)
      nextErrors.file = "Please select a file";
    if (draft.type === "link" && !draft.link.trim())
      nextErrors.link = "Please add a link";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (draft.type === "file" && draft.file) {
      append({
        name: draft.name.trim(),
        type: "file",
        file: draft.file,
        file_name: draft.file.name,
        size_bytes: draft.file.size,
      });
    } else {
      append({
        name: draft.name.trim(),
        type: "link",
        link: draft.link.trim(),
      });
    }
    closeForm();
  };

  return (
    <div className="space-y-4">
      {fields.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-[#363146] mb-3">
            Uploaded document
          </p>
          <div className="space-y-3">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="flex items-center justify-between gap-4 bg-[#F9F9FB] border border-[#EBEBEF] rounded px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#363146] truncate">
                    {field.name}
                  </p>
                  <p className="text-xs text-[#8B83A4] truncate mt-0.5">
                    {field.type === "file"
                      ? `${formatBytes(field.size_bytes ?? 0)} ${fileExtLabel(field.file_name ?? "")}`
                      : field.link}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove ${field.name}`}
                  className="shrink-0 cursor-pointer"
                >
                  <CloseIcon />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isAdding && (
        <div className="p-4 md:p-5">
          <p className="text-sm font-semibold text-[#363146] mb-4">
            Upload a new document
          </p>

          <Input
            label="Document Name"
            name="document_name_draft"
            placeholder="Enter document name"
            value={draft.name}
            onChange={(e) =>
              setDraft((d) => ({ ...d, name: e.target.value }))
            }
            errorMessage={errors.name}
            containerClassName="mb-4"
          />

          <div className="mb-4">
            <label className="block text-sm font-semibold text-[#363146] mb-2">
              Document<span className="text-[#f04c4c]">*</span>
            </label>
            <div className="flex items-center gap-6">
              <RadioOption
                label="Upload file"
                checked={draft.type === "file"}
                onSelect={() => setDraft((d) => ({ ...d, type: "file" }))}
              />
              <RadioOption
                label="Add a link"
                checked={draft.type === "link"}
                onSelect={() => setDraft((d) => ({ ...d, type: "link" }))}
              />
            </div>
          </div>

          {draft.type === "file" ? (
            <FileInput
              name="document_draft_file"
              placeholder="Upload Document"
              formatHint="JPG, PNG or PDF (max 5MB)"
              accept=".jpg,.jpeg,.png,.pdf"
              acceptedMimeTypes={ACCEPTED_DOCUMENT_MIME_TYPES}
              maxSizeBytes={MAX_DOCUMENT_SIZE_BYTES}
              errorMessage={errors.file}
              onChange={(files) =>
                setDraft((d) => ({ ...d, file: files?.[0] ?? null }))
              }
            />
          ) : (
            <Input
              label="Link to document"
              name="document_draft_link"
              placeholder="https://www.example.com/document"
              value={draft.link}
              onChange={(e) =>
                setDraft((d) => ({ ...d, link: e.target.value }))
              }
              errorMessage={errors.link}
            />
          )}

          <div className="flex items-center gap-3 mt-5">
            <button
              type="button"
              onClick={closeForm}
              className="px-5 py-2 text-sm font-medium rounded bg-[#EEEEF4] text-[#514A68] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpload}
              className="px-5 py-2 text-sm font-medium rounded bg-[#3C329D] text-white cursor-pointer"
            >
              Upload
            </button>
          </div>
        </div>
      )}

      {(() => {
        const atLimit = fields.length >= MAX_ONBOARDING_DOCUMENTS;
        const disabled = isAdding || atLimit;
        return (
          <>
            <button
              type="button"
              onClick={disabled ? undefined : openForm}
              disabled={disabled}
              className={cn(
                "w-full border-3 border-dashed rounded p-8 flex items-center justify-center gap-2 transition-colors",
                disabled
                  ? "border-[#EBEBEF] text-[#C7C2D9] cursor-not-allowed"
                  : "border-[#8B83A4] text-[#514A68] hover:bg-gray-50 cursor-pointer",
              )}>
              <PlusIcon color={disabled ? "#C7C2D9" : "#514A68"} />
              <span className="text-sm font-medium">Upload Document</span>
            </button>
            {atLimit && !isAdding && (
              <p className="text-xs text-[#8B83A4] text-center">
                Maximum of {MAX_ONBOARDING_DOCUMENTS} documents reached
              </p>
            )}
          </>
        );
      })()}
    </div>
  );
};

export default DocumentsStep;
