import { OutstandingIcon, UploadIcon } from "@/components/shared/icons";
import ChoiceCard from "./choice-card";
import { useHiringMetadata } from "../../../hooks/hiring-form-context";

export default function AgreementChoice({
  value,
  onChange,
  bulk = false,
}: {
  value: "standard" | "upload" | undefined;
  onChange: (value: "standard" | "upload") => void;
  bulk?: boolean;
}) {
  const metadata = useHiringMetadata();
  const standard = metadata.agreement_types.find(
    (option) => option.key === "rolla_standard",
  );
  const upload = metadata.agreement_types.find(
    (option) => option.key === "upload",
  );
  return (
    <fieldset>
      <legend className="mb-3 body-md-semibold text-(--color-text-body)">
        Select Agreement type
      </legend>
      <div className="grid grid-cols-2 gap-5">
        {standard && (
          <ChoiceCard
            title={standard.label}
            description="Use Rolla’s localised agreement created by our legal team"
            icon={<OutstandingIcon />}
            selected={value === "standard"}
            onSelect={() => onChange("standard")}
          />
        )}
        {upload && (
          <ChoiceCard
            title={upload.label}
            description="Upload a signed signed copy of your own agreement"
            icon={<UploadIcon />}
            selected={value === "upload"}
            onSelect={() => onChange("upload")}
          />
        )}
      </div>
      {bulk && !value && (
        <p className="mt-3 body-xs">Recommended for bulk import</p>
      )}
    </fieldset>
  );
}
