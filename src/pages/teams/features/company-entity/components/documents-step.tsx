import { useHiringMetadata } from "../../../hooks/hiring-form-context";
import { hireFieldError } from "../../../common/hire-form-errors";
import { useEffect, useState } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import { type EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import Input from "@/components/shared/form/input";
import FileInput from "@/components/shared/form/file-input";
import Button from "@/components/shared/form/button";

interface DraftDocument {
  name: string;
  type: "file" | "link";
  file: File | null;
  link: string;
  action_required: "upload_signed_copy" | "acknowledge";
}

const emptyDraft: DraftDocument = {
  name: "",
  type: "file",
  file: null,
  link: "",
  action_required: "upload_signed_copy",
};

function formatFileDetails(
  size: number | undefined,
  fileName: string | undefined,
) {
  const extension = fileName?.split(".").pop()?.toUpperCase() ?? "";
  if (size === undefined) return extension;
  const displaySize =
    size < 1024 * 1024
      ? `${Math.max(1, Math.round(size / 1024))}KB`
      : `${(size / (1024 * 1024)).toFixed(1)}MB`;
  return `${displaySize} ${extension}`.trim();
}

function RadioOption({
  name,
  value,
  label,
  checked,
  onChange,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="h-5 w-5 shrink-0 appearance-none rounded-full border border-[#8EA6EB] bg-white checked:border-[6px] checked:border-[#3C329D] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#3C329D]"
      />
      <span>{label}</span>
    </label>
  );
}

const DocumentsStep = () => {
  const metadata = useHiringMetadata();
  const {
    control,
    setValue,
    formState: { errors: formErrors },
  } = useFormContext<EmployeeCompanyFullType>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "documents",
  });
  const [isAdding, setIsAdding] = useState(false);
  useEffect(() => {
    setValue("document_editor_open", isAdding);
    return () => setValue("document_editor_open", false);
  }, [isAdding, setValue]);
  const [draft, setDraft] = useState<DraftDocument>(emptyDraft);
  const [errors, setErrors] = useState<{
    name?: string;
    file?: string;
    link?: string;
  }>({});
  const atLimit = fields.length >= metadata.max_onboarding_documents;

  const resetForm = () => {
    setDraft(emptyDraft);
    setErrors({});
  };

  const handleUpload = () => {
    if (atLimit) return;
    const nextErrors: typeof errors = {};
    if (!draft.name.trim()) nextErrors.name = "Document name is required";
    if (draft.type === "file" && !draft.file)
      nextErrors.file = "Please select a file";
    if (draft.type === "link") {
      try {
        const url = new URL(draft.link.trim());
        if (url.protocol !== "https:")
          nextErrors.link = "Document URL must use HTTPS";
      } catch {
        nextErrors.link = "Enter a valid document URL";
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (draft.type === "file" && draft.file) {
      append({
        name: draft.name.trim(),
        type: "file",
        action_required: draft.action_required,
        file: draft.file,
        file_name: draft.file.name,
        content_type: draft.file.type,
        size_bytes: draft.file.size,
      });
    } else {
      append({
        name: draft.name.trim(),
        type: "link",
        action_required: draft.action_required,
        link: draft.link.trim(),
      });
    }
    resetForm();
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col gap-8 text-sm text-[#363146]">
      {formErrors.documents?.message && (
        <p role="alert" className="body-xs text-(--color-text-error)">
          {formErrors.documents.message}
        </p>
      )}
      {fields.length > 0 && (
        <section aria-labelledby="uploaded-documents-title">
          <h2 id="uploaded-documents-title" className="text-base font-medium">
            Uploaded document
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="flex min-h-[72px] items-center justify-between gap-4 rounded-md bg-[#F7F8FF] p-4 text-[#514A68]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm">{field.name}</p>
                  <p className="mt-1 truncate text-xs">
                    {field.type === "file"
                      ? formatFileDetails(field.size_bytes, field.file_name)
                      : field.link}
                  </p>
                  {hireFieldError(formErrors.documents?.[index]) && (
                    <p
                      role="alert"
                      className="mt-1 body-xs text-(--color-text-error)"
                    >
                      {hireFieldError(formErrors.documents?.[index])}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${field.name}`}
                  onClick={() => remove(index)}
                  className="shrink-0 cursor-pointer p-1 text-[#F04C4C] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#3C329D]"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m3 3 10 10M13 3 3 13"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {isAdding && (
        <section
          className="flex flex-col gap-6"
          aria-labelledby="upload-document-title"
        >
          <h2 id="upload-document-title" className="mb-1 text-base font-medium">
            Upload a new document
          </h2>
          <Input
            label="Document Name"
            name="document_name_draft"
            value={draft.name}
            onChange={(event) => {
              setDraft((current) => ({ ...current, name: event.target.value }));
              setErrors((current) => ({ ...current, name: undefined }));
            }}
            errorMessage={errors.name}
            className="h-9 rounded-[3px]"
            labelClassName="mb-3 font-medium normal-case"
          />

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-[#363146]">
              Document <span className="text-[#F04C4C]">*</span>
            </legend>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 min-[480px]:gap-x-14">
              <RadioOption
                name="document_type"
                value="file"
                label="Upload file"
                checked={draft.type === "file"}
                onChange={() =>
                  setDraft((current) => ({ ...current, type: "file" }))
                }
              />
              <RadioOption
                name="document_type"
                value="link"
                label="Add a link"
                checked={draft.type === "link"}
                onChange={() =>
                  setDraft((current) => ({ ...current, type: "link" }))
                }
              />
            </div>
          </fieldset>

          <div hidden={draft.type !== "file"}>
            <FileInput
              name="document_draft_file"
              placeholder="Upload Document"
              formatHint="JPG, PNG or PDF (max 5MB)"
              accept=".jpg,.jpeg,.png,.pdf"
              acceptedMimeTypes={metadata.uploads.accepted_mime_types}
              maxSizeBytes={metadata.uploads.max_size_bytes}
              errorMessage={errors.file}
              className="min-h-[132px] border"
              onChange={(files) => {
                setDraft((current) => ({
                  ...current,
                  file: files?.[0] ?? null,
                }));
                setErrors((current) => ({ ...current, file: undefined }));
              }}
            />
          </div>
          {draft.type === "link" && (
            <Input
              label="Link to document"
              name="document_draft_link"
              type="url"
              value={draft.link}
              onChange={(event) => {
                setDraft((current) => ({
                  ...current,
                  link: event.target.value,
                }));
                setErrors((current) => ({ ...current, link: undefined }));
              }}
              errorMessage={errors.link}
              className="h-9 rounded-[3px]"
              labelClassName="mb-3 font-medium normal-case"
            />
          )}

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-[#363146]">
              Action Required <span className="text-[#F04C4C]">*</span>
            </legend>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 min-[480px]:gap-x-14">
              <RadioOption
                name="document_action"
                value="upload_signed_copy"
                label="Upload signed copy"
                checked={draft.action_required === "upload_signed_copy"}
                onChange={() =>
                  setDraft((current) => ({
                    ...current,
                    action_required: "upload_signed_copy",
                  }))
                }
              />
              <RadioOption
                name="document_action"
                value="acknowledge"
                label="Acknowledge"
                checked={draft.action_required === "acknowledge"}
                onChange={() =>
                  setDraft((current) => ({
                    ...current,
                    action_required: "acknowledge",
                  }))
                }
              />
            </div>
          </fieldset>

          <div className="flex gap-8">
            <Button
              type="button"
              color="WHITE"
              size="SMALL"
              className="h-9 w-[120px] rounded-[3px] text-[#363146]"
              onClick={() => {
                resetForm();
                setIsAdding(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="SMALL"
              className="h-9 w-[120px] rounded-[3px]"
              onClick={handleUpload}
            >
              Upload
            </Button>
          </div>
        </section>
      )}

      <button
        type="button"
        className="flex min-h-[72px] w-full cursor-pointer items-center justify-center gap-1 rounded-[3px] border border-dashed border-[#8B83A4] text-sm text-[#514A68] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#3C329D] disabled:cursor-not-allowed disabled:border-[#DFDFEA] disabled:text-[#A8A3BC]"
        disabled={isAdding || atLimit}
        onClick={() => {
          resetForm();
          setIsAdding(true);
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path d="M8 2v12M2 8h12" stroke="currentColor" />
        </svg>
        <span>Upload Document</span>
      </button>
    </div>
  );
};

export default DocumentsStep;
