import { useId, useState } from "react";
import Input from "@/components/shared/form/input";
import Checkbox from "@/components/shared/form/checkbox";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import {
  useSignature,
  type SignatureInputMode,
} from "@/utils/hooks/useSignature";
import SignatureUpload from "@/components/shared/form/signature-upload";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import AgreementDocumentRow from "./agreement-document-row";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { useHiringMetadata } from "../../../hooks/hiring-form-context";

type Signature = NonNullable<ContractorFullType["agreement_signature"]>;

export default function AgreementSigning({
  value,
  onChange,
  showDocument = true,
  onPreview,
  companyName,
  documentTitle,
  onSign,
  disabled = false,
}: {
  value: Signature | undefined;
  onChange: (signature: Signature | undefined) => void;
  showDocument?: boolean;
  onPreview?: () => void;
  companyName?: string;
  documentTitle?: string;
  onSign?: (signature: Signature) => Promise<void>;
  disabled?: boolean;
}) {
  const metadata = useHiringMetadata();
  // Upload produces the same PNG as drawing, so it's offered wherever
  // drawn signatures are allowed.
  const signatureMethods = metadata.signature_types.flatMap<{
    mode: SignatureInputMode;
    label: string;
  }>((option) =>
    option.key === "drawn"
      ? [
          { mode: "draw" as const, label: option.label },
          { mode: "upload" as const, label: "Upload" },
        ]
      : option.key === "typed"
        ? [{ mode: "type" as const, label: option.label }]
        : [],
  );
  const signatureMethodName = useId();
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const {
    canvas,
    mode,
    setMode,
    typed,
    setTyped,
    uploaded,
    uploadError,
    processing,
    upload,
    hasSignature,
    signatureMode,
    start,
    move,
    stop,
    clear,
    value: getSignature,
  } = useSignature(
    signatureMethods.some((option) => option.mode === "draw") ? "draw" : "type",
  );
  const ready =
    name.trim() &&
    consent &&
    signatureMethods.some((option) => option.mode === mode) &&
    hasSignature;
  return (
    <section className="space-y-7 rounded-[3px] bg-(--color-surface-primary) p-5 body-sm text-(--color-text-body)">
      {showDocument && (
        <AgreementDocumentRow title={documentTitle} onPreview={onPreview} />
      )}
      <div>
        <h2 className="body-md-medium">Review and sign</h2>
        <p className="mt-2 body-xs text-(--color-text-caption)">
          {value
            ? `You have signed this agreement${companyName ? ` on behalf of ${companyName}` : ""}.`
            : documentTitle && documentTitle !== "Rolla Standard Agreement"
              ? "Complete the fields below to sign the agreement"
              : "Complete the fields below to sign the standard agreement"}
        </p>
      </div>
      {value ? (
        <div className="flex items-start justify-between gap-4 rounded bg-(--color-secondary)/30 p-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <p className="body-sm-medium text-(--color-text-caption) capitalize">
                {value.full_name}
              </p>
              <span className="body-xs text-(--color-text-caption)">
                {value.position}
              </span>
            </div>
            {value.mode === "draw" ? (
              <img
                src={value.signature}
                alt={`Signature of ${value.full_name}`}
                className="mt-2 h-12 max-w-full object-contain object-left"
              />
            ) : (
              <p className="mt-2 font-serif text-(length:--heading-4-font-size) italic">
                {value.signature}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Remove signature"
            disabled={busy || disabled}
            onClick={() => onChange(undefined)}
          >
            <CloseIcon color="var(--color-icon-error)" />
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="agreement_signer_name"
              label="Full Name"
              placeholder="Rain Olive"
              value={name}
              onChange={(event) => setName(event.target.value)}
              optional
            />
            <Input
              name="agreement_signer_position"
              label="Position Held"
              placeholder="Head HR"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              optional
            />
          </div>
          <div className="overflow-hidden rounded-lg border border-(--color-primary)">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-(--color-secondary) p-3">
              <div>
                <h3 className="body-sm-medium">Your signature</h3>
                <p className="mt-2 body-xs text-(--color-text-caption)">
                  Draw with your mouse or finger, type your name, or upload an image.
                </p>
              </div>
              <fieldset
                className="flex rounded bg-(--color-secondary) p-1"
                aria-label="Signature method"
              >
                {signatureMethods.map((option) => (
                  // `relative` keeps the sr-only (absolute) radio inside the
                  // layout's scroll area; otherwise it makes the window scroll.
                  <label key={option.mode} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name={signatureMethodName}
                      value={option.mode}
                      checked={mode === option.mode}
                      onChange={() => setMode(option.mode)}
                      className="peer sr-only"
                    />
                    <span className="block rounded px-2 py-1 body-xs capitalize text-(--color-text-caption) peer-checked:bg-(--color-text-active) peer-checked:text-(--color-text-button-default) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--color-text-active)">
                      {option.label}
                    </span>
                  </label>
                ))}
              </fieldset>
            </div>
            <canvas
              ref={canvas}
              width={1000}
              height={300}
              aria-label="Draw your signature"
              className={`h-[160px] w-full touch-none text-(--color-text-caption) ${mode === "draw" ? "block" : "hidden"}`}
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={stop}
              onPointerCancel={stop}
              onLostPointerCapture={stop}
            />
            {mode === "type" && (
              <div className="flex h-[160px] items-center px-4">
                <Input
                  name="agreement_typed_signature"
                  aria-label="Type your signature"
                  placeholder="Type your name"
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  className="border-0 font-serif italic"
                />
              </div>
            )}
            {mode === "upload" && (
              <SignatureUpload
                uploaded={uploaded}
                processing={processing}
                error={uploadError}
                onFile={(file) => void upload(file)}
                className="h-[160px]"
              />
            )}
            <div className="flex justify-end px-3 pb-3">
              <Button
                size="SMALL"
                color="WHITE"
                onClick={clear}
                className="px-2 py-1 body-xs"
              >
                Clear Signature
              </Button>
            </div>
          </div>
          <Checkbox
            checked={consent}
            onChange={setConsent}
            label="I confirm that I am authorized to sign on behalf of the Client and agree that this electronic signature is legally equivalent to my handwritten signature."
            className="items-start [&>div]:mt-0.5 [&>div]:shrink-0 [&>span]:text-(length:--body-xs-font-size)"
          />
          <Button
            size="SMALL"
            className="w-full"
            disabled={!ready || busy || disabled || processing}
            onClick={async () => {
              if (!ready || busy || disabled) return;
              const signature: Signature = {
                full_name: name.trim(),
                position: position.trim(),
                signature: getSignature(),
                mode: signatureMode,
              };
              setBusy(true);
              setError("");
              try {
                await onSign?.(signature);
                onChange(signature);
              } catch (error) {
                setError(getErrorMessage(error));
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Signing…" : "Agree and Sign Document"}
          </Button>
          {error && (
            <p role="alert" className="body-xs text-(--color-text-error)">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  );
}
