import { Controller, useFormContext } from "react-hook-form";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import {
  ACCEPTED_DOCUMENT_MIME_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  isExistingContractorFile,
} from "@/utils/lib/form-validation/contractor-validation";
import FileInput from "@/components/shared/form/file-input";
import Toggle from "@/components/shared/toggle";
import { CloseIcon } from "@/components/shared/icons";

// Shown in place of the upload dropzone when a field already references a
// document from a previously saved draft — resuming shouldn't force a
// re-upload of something the server already has.
const ExistingFileCard = ({
  fileName,
  onRemove,
}: {
  fileName: string;
  onRemove: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 bg-[#F7F8FF] rounded-lg px-4 py-5">
    <div className="min-w-0">
      <p className="text-sm font-medium text-[#514A68] truncate">
        {fileName}
      </p>
      <p className="text-xs text-[#514A68] truncate mt-1">
        Already uploaded
      </p>
    </div>
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${fileName}`}
      className="shrink-0 cursor-pointer">
      <CloseIcon />
    </button>
  </div>
);

const ComplianceStep = () => {
  const { control, watch } = useFormContext<ContractorFullType>();
  const requireComplianceDocument = watch("require_compliance_document");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#363146]">
          Contract Agreement
        </p>
        <p className="text-xs text-[#8B83A4] mt-0.5 mb-3">
          Upload a signed copy of your contract Agreement
        </p>
        <Controller
          name="contract_agreement_file"
          control={control}
          render={({ field }) =>
            isExistingContractorFile(field.value) ? (
              <ExistingFileCard
                fileName={field.value.file_name}
                onRemove={() => field.onChange(null)}
              />
            ) : (
              <FileInput
                name="contract_agreement_file"
                placeholder="Upload Document"
                formatHint="JPG, PNG or PDF (max 5MB)"
                accept=".jpg,.jpeg,.png,.pdf"
                acceptedMimeTypes={ACCEPTED_DOCUMENT_MIME_TYPES}
                maxSizeBytes={MAX_DOCUMENT_SIZE_BYTES}
                onChange={(files) => field.onChange(files?.[0] ?? null)}
              />
            )
          }
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#363146]">
              Compliance Document
            </p>
            <p className="text-xs text-[#8B83A4] mt-0.5">
              Require the contractor to upload the necessary compliance
              documents
            </p>
          </div>
          <Controller
            name="require_compliance_document"
            control={control}
            render={({ field }) => (
              <Toggle checked={!!field.value} onChange={field.onChange} />
            )}
          />
        </div>
        {requireComplianceDocument && (
          <div className="mt-3">
            <Controller
              name="compliance_document_file"
              control={control}
              render={({ field }) =>
                isExistingContractorFile(field.value) ? (
                  <ExistingFileCard
                    fileName={field.value.file_name}
                    onRemove={() => field.onChange(null)}
                  />
                ) : (
                  <FileInput
                    name="compliance_document_file"
                    placeholder="Upload Document"
                    formatHint="JPG, PNG or PDF (max 5MB)"
                    accept=".jpg,.jpeg,.png,.pdf"
                    acceptedMimeTypes={ACCEPTED_DOCUMENT_MIME_TYPES}
                    maxSizeBytes={MAX_DOCUMENT_SIZE_BYTES}
                    onChange={(files) => field.onChange(files?.[0] ?? null)}
                  />
                )
              }
            />
          </div>
        )}
      </div>

      <div>
        <p className="text-sm font-semibold text-[#363146]">
          Additional Documents
        </p>
        <p className="text-xs text-[#8B83A4] mt-0.5 mb-3">
          Attach any additional document for the contract
        </p>
        <Controller
          name="additional_documents_file"
          control={control}
          render={({ field }) =>
            isExistingContractorFile(field.value) ? (
              <ExistingFileCard
                fileName={field.value.file_name}
                onRemove={() => field.onChange(null)}
              />
            ) : (
              <FileInput
                name="additional_documents_file"
                placeholder="Upload Document"
                formatHint="JPG, PNG or PDF (max 5MB)"
                accept=".jpg,.jpeg,.png,.pdf"
                acceptedMimeTypes={ACCEPTED_DOCUMENT_MIME_TYPES}
                maxSizeBytes={MAX_DOCUMENT_SIZE_BYTES}
                onChange={(files) => field.onChange(files?.[0] ?? null)}
              />
            )
          }
        />
      </div>
    </div>
  );
};

export default ComplianceStep;
