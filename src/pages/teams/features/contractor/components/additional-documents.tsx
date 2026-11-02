import { useHiringMetadata } from "../../../hooks/hiring-form-context";
import { hireFieldError } from "../../../common/hire-form-errors";
import { useEffect, useState } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import {
  type ContractorFullType,
  contractorDocumentSchema,
} from "@/utils/lib/form-validation/contractor-validation";
import Input from "@/components/shared/form/input";
import FileInput from "@/components/shared/form/file-input";
import Button from "@/components/shared/form/button";
import { UploadIcon } from "@/components/shared/icons";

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

const AdditionalDocuments = ({ compact = false }: { compact?: boolean }) => {
  const metadata = useHiringMetadata();
  const {
    control,
    setValue,
    clearErrors,
    formState: { errors: formErrors },
  } = useFormContext<ContractorFullType>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "additional_documents",
  });
  const [isAdding, setIsAdding] = useState(false);
  // Leaving the step closes the editor, so it must not keep blocking Continue.
  useEffect(
    () => () => setValue("document_editor_open", false),
    [setValue],
  );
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

  const changeDraft = (changes: Partial<DraftDocument>) => {
    const next = { ...draft, ...changes };
    setDraft(next);
    const result = contractorDocumentSchema.safeParse(next);
    setErrors((current) => {
      const nextErrors = { ...current };
      for (const field of ["name", "file", "link"] as const) {
        if (current[field]) {
          nextErrors[field] = result.success
            ? undefined
            : result.error.issues.find((issue) => issue.path[0] === field)
                ?.message;
        }
      }
      return nextErrors;
    });
  };

  const handleUpload = () => {
    if (atLimit) return;
    const parsed = contractorDocumentSchema.safeParse(draft);
    if (!parsed.success) {
      const nextErrors: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "file" || key === "link")
          nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    if (draft.type === "file" && draft.file) {
      append({
        name: draft.name.trim(),
        type: "file",
        action_required: draft.action_required,
        file: draft.file,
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
    setValue("document_editor_open", false);
    clearErrors("additional_documents");
  };

  return (
    <div
      className={
        compact
          ? "flex flex-col gap-5 body-sm text-(--color-text-body)"
          : "flex flex-col gap-8 text-sm text-[#363146]"
      }
    >
      <div>
        <h3 className="font-medium">Additional Documents</h3>
        <p className="mt-1 text-xs text-[#8B83A4]">
          Attach any additional document for the contract
        </p>
      </div>
      {formErrors.additional_documents?.message && (
        <p role="alert" className="text-xs text-[#f04c4c]">
          {formErrors.additional_documents.message}
        </p>
      )}
      {fields.length > 0 && (
        <section
          aria-label={compact ? "Uploaded documents" : undefined}
          aria-labelledby={compact ? undefined : "uploaded-documents-title"}
        >
          {!compact && (
            <h2 id="uploaded-documents-title" className="text-base font-medium">
              Uploaded document
            </h2>
          )}
          <div className={`${compact ? "" : "mt-4 "}flex flex-col gap-4`}>
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="flex min-h-[72px] items-center justify-between gap-4 rounded-md bg-[#F7F8FF] p-4 text-[#514A68]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm">{field.name}</p>
                  <p className="mt-1 truncate text-xs">
                    {field.type === "file"
                      ? formatFileDetails(
                          field.file?.size ?? field.file?.size_bytes,
                          field.file?.name ?? field.file?.file_name,
                        )
                      : field.link}
                  </p>
                  {hireFieldError(formErrors.additional_documents?.[index]) && (
                    <p
                      role="alert"
                      className="mt-1 body-xs text-(--color-text-error)"
                    >
                      {hireFieldError(formErrors.additional_documents?.[index])}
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
          aria-label={compact ? "Upload a new document" : undefined}
          aria-labelledby={compact ? undefined : "upload-document-title"}
        >
          {!compact && (
            <h2
              id="upload-document-title"
              className="mb-1 text-base font-medium"
            >
              Upload a new document
            </h2>
          )}
          <Input
            label="Document Name"
            name="document_name_draft"
            maxLength={150}
            value={draft.name}
            onChange={(event) => {
              changeDraft({ name: event.target.value });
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
              {metadata.onboarding_document_source_types.map((option) => {
                if (option.key !== "upload" && option.key !== "link")
                  return null;
                const type = option.key === "upload" ? "file" : "link";
                return (
                  <RadioOption
                    key={option.key}
                    name="document_type"
                    value={type}
                    label={option.label}
                    checked={draft.type === type}
                    onChange={() => changeDraft({ type })}
                  />
                );
              })}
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
                changeDraft({ file: files?.[0] ?? null });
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
                changeDraft({ link: event.target.value });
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
              {metadata.onboarding_document_actions.map((option) =>
                option.key === "upload_signed_copy" ||
                option.key === "acknowledge" ? (
                  <RadioOption
                    key={option.key}
                    name="document_action"
                    value={option.key}
                    label={option.label}
                    checked={draft.action_required === option.key}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        action_required: option.key as
                          "upload_signed_copy" | "acknowledge",
                      }))
                    }
                  />
                ) : null,
              )}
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
                setValue("document_editor_open", false);
                clearErrors("additional_documents");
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
        className={
          compact
            ? `flex w-full cursor-pointer items-center justify-center gap-1 rounded-[3px] border border-dashed border-(--color-text-disabled) body-sm text-(--color-text-caption) focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--color-focus) disabled:cursor-not-allowed disabled:border-(--color-primary) disabled:text-(--color-text-disabled) ${!fields.length && !isAdding ? "min-h-[132px] flex-col gap-4" : "min-h-14"}`
            : "flex min-h-[104px] w-full cursor-pointer items-center justify-center gap-1 rounded-[3px] border border-dashed border-[#8B83A4] text-sm text-[#514A68] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#3C329D] disabled:cursor-not-allowed disabled:border-[#DFDFEA] disabled:text-[#A8A3BC]"
        }
        disabled={isAdding || atLimit}
        onClick={() => {
          resetForm();
          setIsAdding(true);
          setValue("document_editor_open", true);
        }}
      >
        {compact && !fields.length && !isAdding ? (
          <UploadIcon />
        ) : (
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path d="M8 2v12M2 8h12" stroke="currentColor" />
          </svg>
        )}
        <span>Upload Document</span>
        {compact && !fields.length && !isAdding && (
          <span className="body-xs">JPG, PNG or PDF (max 5MB)</span>
        )}
      </button>
    </div>
  );
};

export default AdditionalDocuments;
