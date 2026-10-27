import { useId, useState } from "react";
import Input from "@/components/shared/form/input";
import Checkbox from "@/components/shared/form/checkbox";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import { useSignature } from "@/utils/hooks/useSignature";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import AgreementDocumentRow from "./agreement-document-row";

type Signature = NonNullable<ContractorFullType["agreement_signature"]>;

export default function AgreementSigning({
  value,
  onChange,
  showDocument = true,
  onPreview,
  companyName,
  documentTitle,
}: {
  value: Signature | undefined;
  onChange: (signature: Signature | undefined) => void;
  showDocument?: boolean;
  onPreview?: () => void;
  companyName?: string;
  documentTitle?: string;
}) {
  const signatureMethodName = useId();
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [consent, setConsent] = useState(false);
  const {
    canvas,
    mode,
    setMode,
    typed,
    setTyped,
    hasDrawing,
    start,
    move,
    stop,
    clear,
    value: getSignature,
  } = useSignature();
  const ready =
    name.trim() &&
    position.trim() &&
    consent &&
    (mode === "draw" ? hasDrawing : typed.trim());
  return (
    <section className="space-y-7 rounded-[3px] bg-(--color-surface-primary) p-5 body-sm text-(--color-text-body)">
      {showDocument && (
        <AgreementDocumentRow title={documentTitle} onPreview={onPreview} />
      )}
      <div>
        <h2 className="body-md-medium">Review and sign</h2>
        <p className="mt-2 body-xs text-(--color-text-caption)">
          {value
            ? `Complete the fields below to accept the Service Engagement Addendum${companyName ? ` on behalf of ${companyName}` : ""}`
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
            <div className="flex items-start justify-between gap-3 border-b border-(--color-secondary) p-3">
              <div>
                <h3 className="body-sm-medium">Your signature</h3>
                <p className="mt-2 body-xs text-(--color-text-caption)">
                  Draw with your mouse or finger, or type your name.
                </p>
              </div>
              <fieldset
                className="flex rounded bg-(--color-secondary) p-1"
                aria-label="Signature method"
              >
                {(["draw", "type"] as const).map((option) => (
                  <label key={option} className="cursor-pointer">
                    <input
                      type="radio"
                      name={signatureMethodName}
                      value={option}
                      checked={mode === option}
                      onChange={() => setMode(option)}
                      className="peer sr-only"
                    />
                    <span className="block rounded px-2 py-1 body-xs capitalize text-(--color-text-caption) peer-checked:bg-(--color-text-active) peer-checked:text-(--color-text-button-default) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--color-text-active)">
                      {option}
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
            disabled={!ready}
            onClick={() => {
              if (ready)
                onChange({
                  full_name: name.trim(),
                  position: position.trim(),
                  signature: getSignature(),
                  mode: mode,
                });
            }}
          >
            Agree and Sign Document
          </Button>
        </>
      )}
    </section>
  );
}
