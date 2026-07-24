import Button from "@/components/shared/form/button";
import FileInput from "@/components/shared/form/file-input";
import Select from "@/components/shared/form/select";
import Input from "@/components/shared/form/input";
import { PlusIcon, CloseIcon } from "@/components/shared/icons";
import { useState } from "react";
import { useForm, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  businessDocumentsSchema,
  type BusinessDocumentsType,
  type KybFullType,
} from "@/utils/lib/form-validation/kyb-validation";

import type { OnboardingMetadataData } from "@/utils/lib/types/kyb.types";
import { formatFileSize } from "@/utils/utils";

interface BusinessDocumentsProps {
  documents: BusinessDocumentsType[];
  setDocuments: (docs: BusinessDocumentsType[]) => void;
  errors: FieldErrors<KybFullType>;
  metadata: OnboardingMetadataData | null;
}

const reqDocs = [
  // {
  //   id: "CERTIFICATE_OF_INCORPORATION",
  //   text: "Certificate of Incorporation",
  // },
  { id: "ARTICLES_OF_INCORPORATION", text: "Articles of Incorporation" },
  // {
  //   id: "BENEFICIAL_OWNERSHIP_CERTIFICATE",
  //   text: "Beneficial Ownership Certificate",
  // },
  // { id: "INCORPORATION_DOCUMENTS", text: "Incorporation Documents" },
  // { value: "CAC_STATUS_REPORT", text: "CAC Status Report" },
];

const fallbackDocumentTypes = [
  {
    value: "CERTIFICATE_OF_INCORPORATION",
    label: "Certificate of Incorporation",
  },
  { value: "ARTICLES_OF_INCORPORATION", label: "Articles of Incorporation" },
  {
    value: "BENEFICIAL_OWNERSHIP_CERTIFICATE",
    label: "Beneficial Ownership Certificate",
  },
  { value: "INCORPORATION_DOCUMENTS", label: "Incorporation Documents" },
  { value: "CAC_STATUS_REPORT", label: "CAC Status Report" },
];

const BusinessDocuments = ({
  documents,
  setDocuments,
  errors: parentErrors,
  metadata,
}: BusinessDocumentsProps) => {
  const [isAdding, setIsAdding] = useState(false);

  const mapMetadataOptions = (items?: { key: string; label: string }[]) => {
    return (items || []).map((item) => ({
      value: item.key,
      label: item.label,
    }));
  };

  const docTypeOptions = metadata?.kyb_document_type
    ? mapMetadataOptions(metadata.kyb_document_type)
    : fallbackDocumentTypes;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    control,
  } = useForm<BusinessDocumentsType>({
    resolver: zodResolver(businessDocumentsSchema),
    defaultValues: {
      documentType: "",
      documentName: "",
      file: null,
    },
  });

  const onSubmit = (data: BusinessDocumentsType) => {
    setDocuments([...documents, data]);
    reset();
    setIsAdding(false);
  };

  const removeDoc = (index: number) => {
    setDocuments(documents.filter((_, i) => i !== index));
  };

  return (
    <div className="mb-8 space-y-8">
      <div className="bg-[#F9F9F9] p-6 rounded-[10px]">
        <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
          Required Documents
        </h2>
        <ul className="space-y-4">
          {reqDocs.map((doc) => (
            <li key={doc.id} className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-[100%] bg-(--color-text-body) inline-block"></span>
              <span className="body-sm-medium text-(--color-text-body)">
                {doc.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
          Uploaded document
        </h2>
        {documents.map((field, index) => (
          <div
            key={index}
            className="p-4 rounded bg-[#F7F8FF] flex items-center justify-between">
            <div className="flex flex-col">
              <span className="body-sm-semibold text-(--color-text-body)">
                {field.documentName}.pdf
              </span>
              <span className="body-xs text-(--color-text-caption)">
                {field.file ? formatFileSize(field.file.size) : "Uploaded"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => removeDoc(index)}
              className="text-red-500 hover:text-red-700 transition-colors">
              <CloseIcon />
            </button>
          </div>
        ))}
      </div>

      {isAdding ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 ">
          <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
            Upload a new document
          </h2>
          <div className="grid grid-cols-1 gap-5">
            <Controller
              name="documentType"
              control={control}
              render={({ field }) => (
                <Select
                  label="Document Type"
                  options={docTypeOptions}
                  placeholder="Select Document Type"
                  {...field}
                  errorMessage={errors.documentType?.message}
                />
              )}
            />
            <Input
              label="Document Name"
              placeholder="e.g. CAC Registration"
              {...register("documentName")}
              errorMessage={errors.documentName?.message}
            />

            <Controller
              name="file"
              control={control}
              render={({ field: { onChange } }) => (
                <FileInput
                  name="doc-file-upload"
                  label="Choose File"
                  required
                  errorMessage={errors.file?.message as string}
                  onChange={(files) =>
                    onChange(files && files.length > 0 ? files[0] : null)
                  }
                />
              )}
            />
          </div>

          <div className="flex items-center justify-start gap-4 pt-2">
            <Button
              variant="SECONDARY"
              size="SMALL"
              type="button"
              className="bg-white text-[#1D1A27] border border-[#EEEEF4]"
              onClick={() => {
                setIsAdding(false);
                reset();
              }}>
              Cancel
            </Button>
            <Button size="SMALL" type="submit">
              Upload
            </Button>
          </div>
        </form>
      ) : (
        <>
          <button
            type="button"
            className="w-full h-16 flex items-center justify-center gap-2 border-[#514A68] border border-dashed rounded text-[#514A68] hover:bg-gray-50 transition-colors"
            onClick={() => setIsAdding(true)}>
            <PlusIcon />
            Upload Document
          </button>
          {parentErrors.documents && (
            <p className="text-red-500 text-xs mt-2">
              {parentErrors.documents.message}
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default BusinessDocuments;
