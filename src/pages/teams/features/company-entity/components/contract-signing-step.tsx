import { useId, useRef, useState, type PointerEvent } from "react";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { useHiringMetadata } from "../../../hooks/hiring-form-context";
import Input from "@/components/shared/form/input";
import Button from "@/components/shared/form/button";
import Checkbox from "@/components/shared/form/checkbox";
import Modal from "@/components/shared/modal";
import ServiceEngagementAddendum from "./service-engagement-addendum";

interface SignatureDetails {
  fullName: string;
  position: string;
  signature: string;
  mode: "draw" | "type";
}

interface ContractSigningStepProps {
  documentUrl?: string;
  companyName?: string;
  onSign?: (details: SignatureDetails) => Promise<void>;
  onDone?: () => void;
}

export default function ContractSigningStep({
  documentUrl,
  companyName,
  onSign,
  onDone,
}: ContractSigningStepProps) {
  const metadata = useHiringMetadata();
  const signatureMethods = metadata.signature_types.flatMap<{
    mode: "draw" | "type";
    label: string;
  }>((option) =>
    option.key === "drawn"
      ? [{ mode: "draw" as const, label: option.label }]
      : option.key === "typed"
        ? [{ mode: "type" as const, label: option.label }]
        : [],
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  const methodName = useId();
  const drawing = useRef(false);
  const [mode, setMode] = useState<"draw" | "type">(
    signatureMethods.some((option) => option.mode === "draw") ? "draw" : "type",
  );
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [typedSignature, setTypedSignature] = useState("");
  const [hasDrawing, setHasDrawing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [success, setSuccess] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready =
    fullName.trim() &&
    consent &&
    signatureMethods.some((option) => option.mode === mode) &&
    (mode === "draw" ? hasDrawing : typedSignature.trim());

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return [
      ((event.clientX - rect.left) * event.currentTarget.width) / rect.width,
      ((event.clientY - rect.top) * event.currentTarget.height) / rect.height,
    ];
  };
  const clear = () => {
    canvas.current?.getContext("2d")?.clearRect(0, 0, 1200, 500);
    setHasDrawing(false);
    setTypedSignature("");
  };
  const sign = async () => {
    if (!onSign || !ready || busy) return;
    setBusy(true);
    setError("");
    try {
      await onSign({
        fullName: fullName.trim(),
        position: position.trim(),
        signature:
          mode === "draw"
            ? canvas.current!.toDataURL("image/png")
            : typedSignature.trim(),
        mode,
      });
      setConfirm(false);
      setSuccess(true);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const document = (expanded = false) =>
    documentUrl ? (
      <iframe
        title="Service Engagement Addendum"
        src={`${documentUrl}#toolbar=0&navpanes=0`}
        className={
          expanded
            ? "h-[78vh] w-full bg-[#EBEAF2]"
            : "h-[570px] w-full bg-[#EBEAF2]"
        }
      />
    ) : (
      <div className={expanded ? "max-h-[78vh] overflow-y-auto" : "w-full"}>
        <ServiceEngagementAddendum companyName={companyName} />
      </div>
    );

  return (
    <div className="grid items-start gap-8 text-[#363146] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div>
        <div className="bg-[#EAE9F1] p-5 sm:p-8">{document()}</div>
        <div className="mt-10 text-center flex items-center justify-center">
          <Button
            color="WHITE"
            className="gap-2 px-4 py-2 text-xs"
            onClick={() => setPreview(true)}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Full Preview
          </Button>
        </div>
      </div>
      <section
        className="rounded border border-[#EBEBEF] bg-white p-6 sm:p-8"
        aria-labelledby="review-sign-title"
      >
        <h2 id="review-sign-title" className="text-lg font-semibold">
          Review and sign
        </h2>
        <p className="mt-3 text-sm leading-5 text-[#514A68]">
          Complete the fields below to accept the Service Engagement Addendum
          {companyName ? ` on behalf of ${companyName}` : ""}.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Input
            name="signer_full_name"
            label="Full Name"
            optional
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
          <Input
            name="signer_position"
            label="Position Held"
            optional
            value={position}
            onChange={(event) => setPosition(event.target.value)}
          />
        </div>
        <div className="mt-6 rounded-lg border border-[#DFDFEA] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium">Your signature</h3>
              <p className="mt-2 text-xs text-[#8B83A4]">
                Draw with your mouse or finger, or type your name.
              </p>
            </div>
            <fieldset
              className="flex rounded bg-[#F5F4F9] p-1"
              aria-label="Signature method"
            >
              {signatureMethods.map((option) => (
                <label key={option.mode} className="cursor-pointer">
                  <input
                    type="radio"
                    name={methodName}
                    value={option.mode}
                    checked={mode === option.mode}
                    onChange={() => setMode(option.mode)}
                    className="peer sr-only"
                  />
                  <span className="block rounded px-3 py-1 text-xs capitalize text-(--color-text-caption) peer-checked:bg-(--color-text-active) peer-checked:text-white peer-focus-visible:outline-2">
                    {option.label}
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
          <canvas
            ref={canvas}
            width={1200}
            height={500}
            aria-label="Draw your signature"
            className={`mt-4 h-[240px] w-full touch-none ${mode === "draw" ? "block" : "hidden"}`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              drawing.current = true;
              const context = event.currentTarget.getContext("2d");
              if (!context) return;
              const [x, y] = point(event);
              context.strokeStyle = "#363146";
              context.lineWidth = 4;
              context.lineCap = "round";
              context.beginPath();
              context.moveTo(x, y);
              context.lineTo(x + 0.1, y + 0.1);
              context.stroke();
              setHasDrawing(true);
            }}
            onPointerMove={(event) => {
              if (!drawing.current) return;
              const context = event.currentTarget.getContext("2d");
              const [x, y] = point(event);
              context?.lineTo(x, y);
              context?.stroke();
            }}
            onPointerUp={() => {
              drawing.current = false;
            }}
            onPointerCancel={() => {
              drawing.current = false;
            }}
            onLostPointerCapture={() => {
              drawing.current = false;
            }}
          />
          {mode === "type" && (
            <div className="flex h-[256px] items-center">
              <Input
                name="typed_signature"
                aria-label="Type your signature"
                placeholder="Type your name"
                value={typedSignature}
                onChange={(event) => setTypedSignature(event.target.value)}
                className="border-0 text-center font-serif text-3xl italic"
              />
            </div>
          )}
          <div className="text-right">
            <Button color="WHITE" onClick={clear} className="px-3 py-1 text-xs">
              Clear Signature
            </Button>
          </div>
        </div>
        <Checkbox
          checked={consent}
          onChange={setConsent}
          className="mt-6 items-start [&>div]:mt-0.5 [&>div]:shrink-0 [&>span]:text-xs"
          label="I confirm that I am authorized to sign on behalf of the Client and agree that this electronic signature is legally equivalent to my handwritten signature."
        />
        <Button
          className="mt-6 w-full px-4 py-3 text-sm"
          disabled={!ready || busy || !onSign}
          onClick={() => setConfirm(true)}
        >
          Agree and Sign Document
        </Button>
      </section>
      <Modal
        isOpen={preview}
        onClose={() => setPreview(false)}
        overlayClassName="bg-black/40 backdrop-blur-none"
        className="max-w-5xl overflow-visible bg-[#EAE9F1] p-6 sm:p-10"
      >
        <button
          type="button"
          aria-label="Close preview"
          onClick={() => setPreview(false)}
          className="absolute -top-4 -right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl text-red-500"
        >
          ×
        </button>
        <div className="mx-auto max-w-[720px] overflow-auto">
          {document(true)}
        </div>
      </Modal>
      <Modal
        isOpen={confirm}
        onClose={() => {
          if (!busy) setConfirm(false);
        }}
        closeOnOutsideClick={!busy}
        overlayClassName="bg-black/40 backdrop-blur-none"
        className="max-w-[400px] rounded p-6"
      >
        <h2 className="text-lg font-semibold">Ready to sign the addendum?</h2>
        <p className="mt-8 text-sm text-[#363146]">
          By proceeding, you confirm that you have reviewed and agree to the
          terms of this addendum with Rolla. Your digital signature will be
          applied to the document, and a signed copy will be sent to your email.
          An email will also be sent out to the employee to begin their
          onboarding process.
        </p>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="mt-8 flex gap-6">
          <Button
            color="WHITE"
            disabled={busy}
            onClick={() => setConfirm(false)}
            className="flex-1 px-3 py-2 text-sm"
          >
            Cancel
          </Button>
          <Button
            disabled={!onSign || busy}
            onClick={() => void sign()}
            className="flex-1 px-3 py-2 text-sm"
          >
            {busy ? "Signing..." : "Agree and Sign"}
          </Button>
        </div>
      </Modal>
      <Modal
        isOpen={success}
        onClose={() => {
          setSuccess(false);
          onDone?.();
        }}
        closeOnOutsideClick={false}
        overlayClassName="bg-black/40 backdrop-blur-none"
        className="max-w-[400px] rounded p-6"
      >
        <h2 className="text-lg font-semibold">Addendum signed successfully!</h2>
        <div className="mx-auto my-10 flex h-28 w-28 items-center justify-center rounded-full border border-[#F5F5FA] ring-8 ring-[#FAFAFD]">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#61EAAF] text-3xl text-white">
            ✓
          </span>
        </div>
        <p className="text-sm leading-5">
          The addendum has been signed, and an onboarding invitation has been
          sent to the employee. They can now get started with their onboarding
          process.
        </p>
        <Button
          className="mt-8 w-full px-4 py-2 text-sm"
          onClick={() => {
            setSuccess(false);
            onDone?.();
          }}
        >
          Done
        </Button>
      </Modal>
    </div>
  );
}
