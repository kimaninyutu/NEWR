import { useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { apiError } from "@/api/hooks/api-error";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import { payrollService } from "@/api/services/payroll.service";
import Button from "@/components/shared/form/button";
import Checkbox from "@/components/shared/form/checkbox";
import Input from "@/components/shared/form/input";
import { EyeIcon } from "@/components/shared/icons";
import type { PayrollAuthorization } from "@/utils/lib/types/payroll.types";
import { ActionFooter } from "../../common/action-footer";
import { openBlankTab } from "../../common/open-blank-tab";
import { buildAuthorizationSignature, isAcceptedSignatureFile } from "./authorization-signature";
import { SignaturePad } from "./signature-pad";
import { StepLayout } from "./step-layout";

interface AuthorizationStepProps {
  businessId: string;
  /** The authorization already on file, if the business signed on an earlier visit. */
  authorization: PayrollAuthorization | null;
  onBack: () => void;
  onComplete: () => void;
  /** Completing setup is under way. */
  busy?: boolean;
  /** Why completing setup failed. */
  error?: string;
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export const AuthorizationStep = ({
  businessId,
  authorization,
  onBack,
  onComplete,
  busy = false,
  error,
}: AuthorizationStepProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const signing = useGuardedMutation();
  const [fullName, setFullName] = useState(authorization?.signer_name ?? "");
  const [position, setPosition] = useState(authorization?.signer_title ?? "");
  const [padSignature, setPadSignature] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [signedAt, setSignedAt] = useState(authorization?.signed_at ?? null);
  const [documentError, setDocumentError] = useState("");

  const signed = signedAt !== null;
  const hasSignature = Boolean(uploadedFile ?? padSignature);
  const canSign = fullName.trim() !== "" && position.trim() !== "" && hasSignature && confirmed;

  const uploadSignature = async (file?: File) => {
    if (!file) return;
    if (!isAcceptedSignatureFile(file)) {
      setUploadError("Upload your signature as a PNG of up to 1 MB.");
      return;
    }
    setUploadError("");
    setUploadedFile(file);
    setUploadedPreview(await readAsDataUrl(file));
  };

  const clearUpload = () => {
    setUploadedFile(null);
    setUploadedPreview(null);
  };

  const sign = () =>
    void signing.run(
      async () => {
        const signature = await buildAuthorizationSignature(
          { signerName: fullName, signerTitle: position, padSignature, uploadedFile },
          businessId,
        );
        return payrollService.post<{ settings: { authorization: PayrollAuthorization | null } }>(
          "settings/authorization",
          signature,
          businessId,
        );
      },
      ({ data }) => setSignedAt(data.data.settings.authorization?.signed_at ?? new Date().toISOString()),
    );

  // The API builds the document from the saved tax details, and the signature once signed.
  const viewDocument = () => {
    const tab = openBlankTab();
    if (!tab) {
      setDocumentError("Your browser blocked the document. Allow pop-ups for this site and try again.");
      return;
    }
    setDocumentError("");
    payrollService.read<{ url: string }>("settings/authorization/pdf", businessId).then(
      ({ data }) => {
        tab.location.href = data.data.url;
      },
      (failure) => {
        tab.close();
        setDocumentError(apiError(failure));
      },
    );
  };

  return (
    <StepLayout
      title="Authorize tax filing"
      descriptionClassName="max-w-[408px] mx-auto"
      description="Sign the required tax authorization documents to allow Rolla to file payroll taxes on behalf of your business."
      footer={
        <ActionFooter
          onBack={onBack}
          onPrimary={onComplete}
          primaryDisabled={!signed || busy}
          error={error}
        />
      }>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,415px)_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-4 bg-[#EEEEF4] px-6 py-10">
          <h2 className="body-md-medium text-[#1D1A27]">Payroll tax filing authorization</h2>
          <p className="body-sm text-[#514A68]">
            Lets Rolla prepare, sign and file payroll tax returns, remittances and related forms
            with the tax authorities on your tax details, for the payroll Rolla processes for you.
          </p>
          <button
            type="button"
            onClick={viewDocument}
            className="flex w-fit items-center gap-2 rounded bg-white px-4 py-2 body-xs-medium text-[#363146]">
            <EyeIcon />
            View document
          </button>
          {documentError && (
            <p role="alert" className="body-sm text-(--color-text-error)">
              {documentError}
            </p>
          )}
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

          {!signed && (
            <>
              <div className="mt-6">
                <SignaturePad
                  uploadedImage={uploadedPreview}
                  onChange={setPadSignature}
                  onClear={clearUpload}
                />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png"
                aria-label="Signature file"
                className="hidden"
                onChange={(event) => {
                  void uploadSignature(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-7 h-10 w-full rounded bg-[#EEEEF4] body-sm-semibold text-[#363146]">
                Upload Signature
              </button>
              {uploadError && (
                <p role="alert" className="mt-2 body-sm text-(--color-text-error)">
                  {uploadError}
                </p>
              )}

              <Checkbox
                className="mt-7 items-start"
                checked={confirmed}
                onChange={setConfirmed}
                label="I confirm that I am authorized to sign on behalf of the Client and agree that this electronic signature is legally equivalent to my handwritten signature."
              />
            </>
          )}

          {signing.error && (
            <p role="alert" className="mt-4 whitespace-pre-line body-sm text-(--color-text-error)">
              {signing.error}
            </p>
          )}
          {signedAt && (
            <p role="status" className="mt-6 body-sm text-[#078900]">
              Signed on {format(parseISO(signedAt), "MMM d, yyyy")}.
            </p>
          )}

          <Button
            size="SMALL"
            className="mt-7 w-full normal-case"
            disabled={!canSign || signed || signing.busy}
            onClick={sign}>
            {signed ? "Document Signed" : "Agree and Sign Document"}
          </Button>
        </article>
      </div>
    </StepLayout>
  );
};
