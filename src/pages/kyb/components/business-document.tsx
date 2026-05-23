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

interface BusinessDocumentsProps {
  documents: BusinessDocumentsType[];
  setDocuments: (docs: BusinessDocumentsType[]) => void;
  errors: FieldErrors<KybFullType>;
}

const reqDocs = [
  {
    id: "cac",
    text: "Certificate of Incorporation (CAC)",
  },
  {
    id: "prof",
    text: "Proof of business address",
  },
  {
    id: "license",
    text: "Regulatory/operating license (if applicable)",
  },
];

const documentTypes = [
  { value: "cac", label: "Certificate of Incorporation (CAC)" },
  { value: "proofOfAddress", label: "Proof of Business Address" },
  { value: "license", label: "Regulatory/Operating License" },
  { value: "other", label: "Other Document" },
];

const BusinessDocuments = ({
  documents,
  setDocuments,
  errors: parentErrors,
}: BusinessDocumentsProps) => {
  const [isAdding, setIsAdding] = useState(false);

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
                {/* add actual size later */}
                2.58MB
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
                  options={documentTypes}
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

            <FileInput name="tempDocFile" label="Choose File" />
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
            <p className="text-red-500 text-xs mt-2">{parentErrors.documents.message}</p>
          )}
        </>
      )}
    </div>
  );
};

export default BusinessDocuments;