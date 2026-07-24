import { useRef, useState } from "react";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface InteracOtpStepProps {
  email: string;
  onClose: () => void;
  onSubmit: (code: string) => Promise<{ success: boolean; message?: string }>;
  // onResend: () => Promise<void>; // no resend endpoint yet — see BUSINESS_INTERAC_EMAIL_FRONTEND_HANDOFF.md
}

const DIGIT_COUNT = 6;

const InteracOtpStep = ({ email, onClose, onSubmit }: InteracOtpStepProps) => {
  const [digits, setDigits] = useState<string[]>(Array(DIGIT_COUNT).fill(""));
  const [acknowledged, setAcknowledged] = useState([false, false, false]);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // const [resending, setResending] = useState(false); // resend disabled — see below
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const code = digits.join("");
  const allAcknowledged = acknowledged.every(Boolean);

  const setDigitAt = (index: number, val: string) => {
    setDigits((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleDigitChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, "").slice(-1);
    setDigitAt(index, clean);
    if (clean && index < DIGIT_COUNT - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const next = Array(DIGIT_COUNT).fill("");
    for (let i = 0; i < DIGIT_COUNT && i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const focusIndex = Math.min(pasted.length, DIGIT_COUNT) - 1;
    inputRefs.current[Math.max(focusIndex, 0)]?.focus();
  };

  const toggleAck = (index: number) => {
    setAcknowledged((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const handleSubmit = async () => {
    if (code.length !== DIGIT_COUNT || !allAcknowledged) return;
    setSubmitting(true);
    setErrorMessage("");
    try {
      const result = await onSubmit(code);
      if (!result.success) {
        setErrorMessage(result.message || "Invalid code. Try again");
        setDigits(Array(DIGIT_COUNT).fill(""));
        inputRefs.current[0]?.focus();
      }
    } finally {
      setSubmitting(false);
    }
  };

  // const handleResend = async () => {
  //   setResending(true);
  //   try {
  //     await onResend();
  //   } finally {
  //     setResending(false);
  //   }
  // };

  return (
    <div className="bg-white rounded w-[380px] p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="h6 text-(--color-text-heading)">Transaction OTP</h2>
        <button type="button" onClick={onClose} className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>
      <p className="body-xs text-(--color-text-caption) mb-6">
        Please enter the OTP code sent to your email to link your Interac email. The
        code is valid for a short time.
      </p>

      <label className="block body-xs font-semibold text-(--color-text-heading) mb-2">
        Enter 6-digit code
      </label>
      <div className="flex justify-between gap-2 mb-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : undefined}
            value={digit}
            onChange={(e) => handleDigitChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={`w-11 h-12 text-center rounded-lg border focus:border-(--color-primary) focus:ring-0 focus:outline-none body-md font-semibold transition-colors ${
              errorMessage
                ? "bg-(--color-surface-error) border-(--color-error) text-(--color-text-error)"
                : "bg-[#F7F7F9] border-transparent text-(--color-text-heading)"
            }`}
          />
        ))}
      </div>

      {errorMessage && (
        <p className="body-xs text-(--color-text-error) mb-2">{errorMessage}</p>
      )}

      {/* Resend disabled — no backend endpoint yet, see BUSINESS_INTERAC_EMAIL_FRONTEND_HANDOFF.md
      <p className="body-xs text-(--color-text-body)">
        Didn&rsquo;t receive the code?{" "}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="font-bold text-(--color-text-active) cursor-pointer disabled:opacity-60"
        >
          {resending ? "Resending…" : "Resend code"}
        </button>
      </p>
      */}

      <p className="body-xs text-(--color-text-caption) mt-4">
        By linking <span className="font-semibold text-(--color-text-body)">{email}</span>
      </p>

      <div className="flex flex-col gap-2.5 mt-3">
        {[
          "I attest that this is my business Interac email address and wish to link it to my business account",
          "I understand that I can only deposit into my account using this Interac email",
          "I understand that this linkage is final",
        ].map((label, index) => (
          <label key={index} className="flex items-start gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acknowledged[index]}
              onChange={() => toggleAck(index)}
              className="mt-0.5 w-4 h-4 rounded border-2 border-gray-300 accent-(--color-surface-button-default) shrink-0"
            />
            <span className="body-xs text-(--color-text-body)">{label}</span>
          </label>
        ))}
      </div>

      <div className="flex gap-3 pt-6">
        <Button color="WHITE" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button
          className="flex-1"
          disabled={code.length !== DIGIT_COUNT || !allAcknowledged || submitting}
          onClick={handleSubmit}
        >
          {submitting ? "Submitting…" : "Submit"}
        </Button>
      </div>
    </div>
  );
};

export default InteracOtpStep;
