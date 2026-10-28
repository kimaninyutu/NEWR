import { useFormContext, useWatch } from "react-hook-form";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { SigningDetails } from "../../../common/hire-signature";
import HirePdfPreview from "../../../common/hire-pdf-preview";
import AgreementDocumentRow from "./agreement-document-row";
import type {
  ContractorFullType,
  ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import { isExistingContractorFile } from "@/utils/lib/form-validation/contractor-validation";
import AgreementSigning from "./agreement-signing";
import ReviewStep from "./review-step";

export default function SignatureStep({
  contractorType,
  hireId,
  onSign,
  busy,
}: {
  contractorType: ContractorType;
  hireId?: string | null;
  onSign?: (signature: SigningDetails) => Promise<void>;
  busy?: boolean;
}) {
  const businessId = useSelector(selectBusinessId) as string;
  const [preview, setPreview] = useState(false);
  const {
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<ContractorFullType>();
  const signature = useWatch({ control, name: "agreement_signature" });
  const agreementType = useWatch({ control, name: "agreement_type" });
  const file: unknown = useWatch({ control, name: "contract_agreement_file" });
  const documentTitle =
    agreementType === "upload"
      ? file instanceof File
        ? file.name
        : isExistingContractorFile(file)
          ? file.file_name
          : "Contract Agreement"
      : "Rolla Standard Agreement";
  return (
    <>
      <div className="mx-auto max-w-[584px]">
        {agreementType === "upload" ? (
          <div className="bg-white p-5">
            <AgreementDocumentRow
              title={documentTitle}
              onPreview={hireId ? () => setPreview(true) : undefined}
            />
          </div>
        ) : (
          <AgreementSigning
            value={signature}
            documentTitle={documentTitle}
            onPreview={hireId ? () => setPreview(true) : undefined}
            onSign={onSign}
            disabled={busy}
            onChange={(value) => {
              setValue("agreement_signature", value, { shouldDirty: true });
              clearErrors("agreement_signature");
            }}
          />
        )}
        {errors.agreement_signature?.message && (
          <p
            role="alert"
            className="px-5 pb-5 body-xs text-(--color-text-error)"
          >
            {errors.agreement_signature.message}
          </p>
        )}
      </div>
      {preview && hireId && (
        <HirePdfPreview
          hireId={hireId}
          businessId={businessId}
          kind={agreementType === "upload" ? "upload" : "agreement"}
          onClose={() => setPreview(false)}
        />
      )}
      <div className="mt-16 border border-(--color-secondary) bg-(--color-surface-primary) p-6">
        <ReviewStep contractorType={contractorType} />
      </div>
    </>
  );
}
