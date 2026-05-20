import Button from "@/components/shared/form/button";
import FileInput from "@/components/shared/form/file-input";
import Select from "@/components/shared/form/select";
import { PlusIcon } from "@/components/shared/icons";
import { useState } from "react";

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

const documents = [
  { value: "cac", label: "Certificate of Incorporation (CAC)" },
  { value: "driversLicence", label: "Drivers Licence" },
  { value: "passport", label: "Passport" },
  { value: "nin", label: "NIN" },
];

const BusinessDocuments = () => {
  const [docsInput, setDocsInput] = useState<boolean>(false);

  return (
    <div className="mb-8 space-y-5">
      <div className="bg-[#F9F9F9] rounded p-4">
        <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
          Required Documents
        </h2>
        {reqDocs.map((doc, idx) => (
          <ul
            className={`flex items-center gap-3 ${idx >= 2 ? "" : "mb-4"}`}
            key={doc.id}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-(--color-text-body)"></span>
            <li className="body-sm-medium text-(--color-text-body)">
              {doc.text}
            </li>
          </ul>
        ))}
      </div>

      {docsInput && (
        <div className="space-y-5">
          <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
            Upload a new document
          </h2>
          <Select
            label="Document Type"
            name="documentType"
            options={documents}
            placeholder="Select Document Type"
          />
          <Select
            label="Document Name"
            name="documentType"
            options={documents}
            placeholder="Select Document Type"
          />

          <FileInput name="Upload  Document" />

          <div className="flex items-center justify-start gap-5">
            <Button
              variant="SECONDARY"
              size="SMALL"
              className="bg-[#F3F3F3] text-[#1D1A27] border-none"
              onClick={() => setDocsInput(!docsInput)}
            >
              Cancel
            </Button>
            <Button size="SMALL">Upload</Button>
          </div>
        </div>
      )}
      {docsInput ? (
        ""
      ) : (
        <button
          className="w-full h-16 my-6 flex items-center justify-center gap-2 border-[#514A68] border border-dashed rounded"
          onClick={() => setDocsInput(!docsInput)}
        >
          <PlusIcon />
          Upload Document
        </button>
      )}
    </div>
  );
};

export default BusinessDocuments;
