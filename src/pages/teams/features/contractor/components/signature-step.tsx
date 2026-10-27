import { useFormContext, useWatch } from "react-hook-form";
import type {
  ContractorFullType,
  ContractorType,
} from "@/utils/lib/form-validation/contractor-validation";
import { isExistingContractorFile } from "@/utils/lib/form-validation/contractor-validation";
import AgreementSigning from "./agreement-signing";
import ReviewStep from "./review-step";

export default function SignatureStep({
  contractorType,
}: {
  contractorType: ContractorType;
}) {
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
        <AgreementSigning
          value={signature}
          documentTitle={documentTitle}
          onChange={(value) => {
            setValue("agreement_signature", value, { shouldDirty: true });
            clearErrors("agreement_signature");
          }}
        />
        {errors.agreement_signature?.message && (
          <p
            role="alert"
            className="px-5 pb-5 body-xs text-(--color-text-error)"
          >
            {errors.agreement_signature.message}
          </p>
        )}
      </div>
      <div className="mt-16 border border-(--color-secondary) bg-(--color-surface-primary) p-6">
        <ReviewStep contractorType={contractorType} />
      </div>
    </>
  );
}
