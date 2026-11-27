import { useRef, useState } from "react";
import Button from "@/components/shared/form/button";
import Checkbox from "@/components/shared/form/checkbox";
import Input from "@/components/shared/form/input";
import { EyeIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { ActionFooter } from "../../common/action-footer";
import { ModalShell } from "../../common/modal-shell";
import { SignaturePad } from "./signature-pad";
import { StepLayout } from "./step-layout";

const TAX_FORM = {
  src: "/assets/payroll/tax-form-8821.png",
  alt: "IRS Form 8821, Tax Information Authorization",
};

interface AuthorizationStepProps {
  onBack: () => void;
  onComplete: () => void;
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export const AuthorizationStep = ({ onBack, onComplete }: AuthorizationStepProps) => {
  const { openModal } = useModal();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [padSignature, setPadSignature] = useState<string | null>(null);
  const [uploadedSignature, setUploadedSignature] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [signed, setSigned] = useState(false);

  const hasSignature = Boolean(uploadedSignature ?? padSignature);
  const canSign = fullName.trim() !== "" && position.trim() !== "" && hasSignature && confirmed;

  const uploadSignature = async (file?: File) => {
    if (file) setUploadedSignature(await readAsDataUrl(file));
  };

  const openFullPreview = () =>
    openModal(
      <ModalShell title="Tax Information Authorization" className="max-w-[640px]">
        <div className="max-h-[75vh] overflow-y-auto pb-4">
          <img src={TAX_FORM.src} alt={TAX_FORM.alt} className="w-full" />
        </div>
      </ModalShell>,
    );

  return (
    <StepLayout
      title="Authorize tax filing"
      descriptionClassName="max-w-[408px] mx-auto"
      description="Sign the required tax authorization documents to allow Rolla to file payroll taxes on behalf of your business."
      footer={<ActionFooter onBack={onBack} onPrimary={onComplete} primaryDisabled={!signed} />}>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,415px)_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col items-center gap-8 pt-7">
          <div className="w-full bg-[#EEEEF4] px-6 py-10">
            <img
              src={TAX_FORM.src}
              alt={TAX_FORM.alt}
              className="mx-auto w-full max-w-[300px] shadow-sm"
            />
          </div>
          <button
            type="button"
            onClick={openFullPreview}
            className="flex items-center gap-2 rounded bg-[#EEEEF4] px-4 py-2 body-xs-medium text-[#363146]">
            <EyeIcon />
            Full Preview
          </button>
        </div>

        <article className="bg-white p-5">
          <h2 className="body-md-medium text-[#1D1A27]">Review and sign</h2>
          <p className="mt-2 body-sm text-[#514A68]">Sign the document so we can pay your taxes</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Input
              name="signerName"
              label="Full Name"
              optional
              disabled={signed}
              placeholder="Rain Olive"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
            <Input
              name="signerPosition"
              label="Position Held"
              optional
              disabled={signed}
              placeholder="Head HR"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
            />
          </div>

          <div className="mt-6">
            <SignaturePad
              uploadedImage={uploadedSignature}
              onChange={setPadSignature}
              onClear={() => setUploadedSignature(null)}
              disabled={signed}
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void uploadSignature(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={signed}
            onClick={() => fileInputRef.current?.click()}
            className="mt-7 h-10 w-full rounded bg-[#EEEEF4] body-sm-semibold text-[#363146] disabled:opacity-60">
            Upload Signature
          </button>

          <Checkbox
            className="mt-7 items-start"
            checked={confirmed}
            disabled={signed}
            onChange={setConfirmed}
            label="I confirm that I am authorized to sign on behalf of the Client and agree that this electronic signature is legally equivalent to my handwritten signature."
          />

          <Button size="SMALL"
            className="mt-7 w-full normal-case"
            disabled={!canSign || signed}
            onClick={() => setSigned(true)}>
            {signed ? "Document Signed" : "Agree and Sign Document"}
          </Button>
        </article>
      </div>
    </StepLayout>
  );
};
