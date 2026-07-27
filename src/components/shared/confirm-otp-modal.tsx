import { useRef, useState } from "react";
import { CloseIcon, SpinnerIcon } from "@/components/shared/icons";

interface ConfirmOtpModalProps {
  isOpen: boolean;
  confirmToken: string | undefined;
  twoFaMethod?: "email" | "authenticator";
  successTitle: string;
  successMessage: string;
  onConfirm: (code: string) => Promise<{ success: boolean; message?: string }>;
  onResend: () => Promise<void>;
  onCancel: () => Promise<void> | void;
  onClose: () => void;
}

type Step = "otp" | "failed" | "success";

const DIGIT_COUNT = 6;

const ConfirmOtpModal = ({
  isOpen,
  confirmToken,
  twoFaMethod = "email",
  successTitle,
  successMessage,
  onConfirm,
  onResend,
  onCancel,
  onClose,
}: ConfirmOtpModalProps) => {
  const [step, setStep] = useState<Step>("otp");
  const [digits, setDigits] = useState<string[]>(Array(DIGIT_COUNT).fill(""));
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  if (!isOpen) return null;

  const reset = () => {
    setStep("otp");
    setDigits(Array(DIGIT_COUNT).fill(""));
    setTouched(false);
    setErrorMessage("");
  };

  const handleCloseBeforeComplete = async () => {
    if (confirmToken) {
      try {
        await onCancel();
      } catch {
        // best-effort cancel; ignore errors so the modal can still close
      }
    }
    reset();
    onClose();
  };

  const handleDone = () => {
    reset();
    onClose();
  };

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

  const code = digits.join("");
  const codeIncomplete = code.length !== DIGIT_COUNT;

  const handleSubmit = async () => {
    setTouched(true);
    if (codeIncomplete) return;

    setSubmitting(true);
    setErrorMessage("");
    try {
      const result = await onConfirm(code);
      if (result.success) {
        setStep("success");
      } else {
        setErrorMessage(result.message || "Invalid code. Please try again.");
        setStep("failed");
      }
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
      setStep("failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await onResend();
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[373px] rounded-[4px] bg-white p-6 shadow-xl">
        {step === "otp" && (
          <div>
            <div className="w-full flex justify-between items-center">
              <h2 className="body-lg font-semibold text-(--color-text-heading)">Transaction OTP</h2>
              <button onClick={handleCloseBeforeComplete} className="cursor-pointer">
                <CloseIcon color="#F04C4C" />
              </button>
            </div>

            <p className="mt-1 mb-10 font-normal body-xs text-(--color-text-body)">
              {twoFaMethod === "email"
                ? "Please enter the OTP code sent to your email to verify and complete this transaction. The code is valid for a short time."
                : "Please enter the OTP code gotten from authenticator app to verify and complete this transaction. The code is valid for a short time."}
            </p>

            <div className="mt-14 flex flex-col gap-6">
              <div className="space-y-3">
                <label className="block body-xs font-semibold text-(--color-text-heading)">
                  Enter 6-digit code
                </label>

                <div className="flex justify-between gap-2">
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
                      className={`w-[49px] h-[52px] text-center rounded-[8px] border focus:border-(--color-primary) focus:ring-0 focus:outline-none body-lg font-semibold transition-colors ${
                        touched && codeIncomplete
                          ? "bg-(--color-surface-error) border-(--color-error) text-(--color-text-error)"
                          : "bg-[#F7F7F9] border-transparent text-(--color-text-heading)"
                      }`}
                    />
                  ))}
                </div>

                {touched && codeIncomplete && (
                  <div className="flex justify-start items-start mt-6 gap-2">
                    <span className="body-xs text-(--color-text-error)">Verification code is required</span>
                  </div>
                )}
              </div>
            </div>

            {twoFaMethod === "email" ? (
              <p className="mt-6 mb-3 text-center cursor-auto font-normal body-xs text-(--color-text-body)">
                Didn&rsquo;t receive the code?{" "}
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="font-bold cursor-pointer text-(--color-text-active) disabled:opacity-60"
                >
                  {resending ? "Resending…" : "Resend code"}
                </button>
              </p>
            ) : (
              <p className="mt-6 mb-3 text-center cursor-auto font-normal body-xs text-(--color-text-body)">
                Get code from 2fa application setup
              </p>
            )}

            <div className="flex gap-12 mt-8 pt-4">
              <button
                type="button"
                onClick={handleCloseBeforeComplete}
                className="flex-1 rounded-[4px] bg-gray-100 px-4 py-3 body-xs font-semibold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 rounded-sm bg-[#3C329D] px-4 py-3 body-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
              >
                {submitting ? (
                  <div className="flex items-center">
                    <SpinnerIcon className="-ml-1 mr-3 h-5 w-5 text-white" />
                    <span>Processing...</span>
                  </div>
                ) : (
                  <span>Complete Transaction</span>
                )}
              </button>
            </div>
          </div>
        )}

        {step === "failed" && (
          <div>
            <div className="w-full flex justify-between items-center">
              <h2 className="body-lg font-semibold text-(--color-text-heading)">Transaction Failed</h2>
              <button onClick={handleDone} className="cursor-pointer">
                <CloseIcon color="#F04C4C" />
              </button>
            </div>

            <div className="my-6 mx-auto w-[100px] h-[100px] rounded-full bg-[#FDE9E7] flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#F04C4C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>

            <p className="mt-6 mb-3 text-start cursor-auto font-normal body-xs text-(--color-text-body)">
              {errorMessage || "Something went wrong while processing your transaction. Please try again in a moment."}
            </p>

            <div className="flex gap-12 mt-8 pt-4">
              <button
                type="button"
                onClick={() => setStep("otp")}
                className="flex-1 rounded-sm bg-[#3C329D] px-4 py-3 body-xs font-semibold text-white flex items-center justify-center cursor-pointer"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {step === "success" && (
          <div>
            <div className="w-full flex justify-between items-center">
              <h2 className="body-lg font-semibold text-(--color-text-heading)">{successTitle}</h2>
              <button onClick={handleDone} className="cursor-pointer">
                <CloseIcon color="#F04C4C" />
              </button>
            </div>

            <div className="my-6 mx-auto w-[100px] h-[100px] rounded-full bg-[#69F0AE] flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <p className="mt-6 mb-3 text-start cursor-auto font-normal body-xs text-(--color-text-body)">
              {successMessage}
            </p>

            <div className="flex gap-12 mt-8 pt-4">
              <button
                type="button"
                onClick={handleDone}
                className="flex-1 rounded-sm bg-[#3C329D] px-4 py-3 body-xs font-semibold text-white flex items-center justify-center cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConfirmOtpModal;
