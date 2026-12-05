import { useHiringMetadata } from "../../../hooks/hiring-form-context";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";
import FileInput from "@/components/shared/form/file-input";
import { CloseIcon, OutstandingIcon } from "@/components/shared/icons";
import {
  isExistingContractorFile,
  type ContractorFullType,
} from "@/utils/lib/form-validation/contractor-validation";
import AgreementChoice from "./agreement-choice";
import AgreementDocumentRow from "./agreement-document-row";
import AdditionalDocuments from "./additional-documents";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import HirePdfPreview from "../../../common/hire-pdf-preview";

export default function AgreementStep({ hireId }: { hireId?: string | null }) {
  const [preview, setPreview] = useState(false);
  const businessId = useSelector(selectBusinessId) as string;
  const metadata = useHiringMetadata();
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ContractorFullType>();
  const type = useWatch({ control, name: "agreement_type" });
  return (
    <div className="space-y-6">
      <Controller
        name="agreement_type"
        control={control}
        render={({ field }) => (
          <AgreementChoice
            value={field.value}
            onChange={(value) => {
              if (value !== field.value)
                setValue("agreement_signature", undefined);
              field.onChange(value);
            }}
          />
        )}
      />
      {type && (
        <>
          {type === "standard" ? (
            <div>
              <h2 className="mb-3 body-sm-semibold text-(--color-text-body)">
                Rolla Agreement
              </h2>
              <AgreementDocumentRow onPreview={hireId ? () => setPreview(true) : undefined} />
              {!hireId && <p className="mt-2 body-xs text-(--color-text-caption)">Save the draft to enable agreement preview.</p>}
            </div>
          ) : (
            <div>
              <h2 className="body-sm-semibold text-(--color-text-body)">
                Contract Agreement
              </h2>
              <p className="mb-3 mt-1 body-xs text-(--color-text-caption)">
                Upload a signed copy of your contract Agreement
              </p>
              <Controller
                name="contract_agreement_file"
                control={control}
                render={({ field }) =>
                  field.value ? (
                    <SelectedAgreementFile
                      file={field.value}
                      onRemove={() => field.onChange(null)}
                    />
                  ) : (
                    <FileInput
                      name={field.name}
                      accept=".jpg,.jpeg,.png,.pdf"
                      acceptedMimeTypes={metadata.uploads.accepted_mime_types}
                      maxSizeBytes={metadata.uploads.max_size_bytes}
                      onChange={(files) => field.onChange(files?.[0] ?? null)}
                      errorMessage={
                        errors.contract_agreement_file?.message as
                          string | undefined
                      }
                    />
                  )
                }
              />
            </div>
          )}
          <div>
            <label
              htmlFor="contract_name"
              className="block body-sm-semibold text-(--color-text-body)"
            >
              Contract Name (optional)
            </label>
            <p className="mb-2 mt-1 body-xs text-(--color-text-caption)">
              This contract name will appear on the agreement
            </p>
            <Input
              aria-label="Contract Name"
              optional
              placeholder="Product Design Contract"
              {...register("contract_name")}
              errorMessage={errors.contract_name?.message}
            />
          </div>
          {type === "standard" && (
            <div>
              <label
                htmlFor="special_clause"
                className="block body-sm-semibold text-(--color-text-body)"
              >
                Special clause (optional)
              </label>
              <p className="mb-2 mt-1 body-xs text-(--color-text-caption)">
                Add a special clause on the contract
              </p>
              <Textarea
                aria-label="Special clause"
                optional
                rows={4}
                className="rounded-[3px] border-(--color-primary) bg-(--color-surface-primary)"
                {...register("special_clause")}
                errorMessage={errors.special_clause?.message}
              />
            </div>
          )}
          <AdditionalDocuments compact />
        </>
      )}
      {preview && hireId && (
        <HirePdfPreview hireId={hireId} businessId={businessId} kind="agreement" onClose={() => setPreview(false)} />
      )}
    </div>
  );
}

function SelectedAgreementFile({
  file,
  onRemove,
}: {
  file: unknown;
  onRemove: () => void;
}) {
  const name =
    file instanceof File
      ? file.name
      : isExistingContractorFile(file)
        ? file.file_name
        : "";
  const bytes =
    file instanceof File
      ? file.size
      : isExistingContractorFile(file)
        ? file.size_bytes
        : 0;
  return (
    <div className="flex items-center gap-3 rounded-md bg-(--color-secondary)/30 p-4">
      <span className="text-(--color-text-caption) [&_path]:stroke-current">
        <OutstandingIcon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate body-sm">{name}</p>
        <p className="mt-1 body-xs text-(--color-text-caption)">
          {(bytes / 1024 / 1024).toFixed(1)}MB{" "}
          {name.split(".").pop()?.toUpperCase()}
        </p>
      </div>
      <button type="button" aria-label={`Remove ${name}`} onClick={onRemove}>
        <CloseIcon color="var(--color-icon-error)" />
      </button>
    </div>
  );
}
