import { useEffect, useState } from "react";
import { CloseIcon, SpinnerIcon } from "@/components/shared/icons";
import OtpInput from "@/components/shared/otp-input";
import { getErrorMessage } from "@/utils/lib/error-utils";
import Button from "./form/button";

const MAX_RESENDS = 3;
const RESEND_COOLDOWN_SECONDS = 60;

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
  const [resendCount, setResendCount] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendError, setResendError] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const reset = () => {
    setStep("otp");
    setDigits(Array(DIGIT_COUNT).fill(""));
    setTouched(false);
    setErrorMessage("");
    setResendCount(0);
    setResendCooldown(0);
    setResendError("");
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
  location.reload();
    reset();
    onClose();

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

  const resendDisabled =
    resending || resendCooldown > 0 || resendCount >= MAX_RESENDS;

  const handleResend = async () => {
    if (resendDisabled) return;
    setResending(true);
    setResendError("");
    try {
      await onResend();
      setResendCount((c) => c + 1);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setResendError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const resendLabel = resending
    ? "Resending…"
    : resendCount >= MAX_RESENDS
      ? "Max resends reached"
      : resendCooldown > 0
        ? `Resend code (${resendCooldown}s)`
        : "Resend code";

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[402px] rounded-[4px] bg-white p-6 shadow-xl">
        {step === "otp" && (
          <div>
            <div className="w-full flex justify-between items-center">
              <h2 className="body-lg font-semibold text-(--color-text-heading)">
                Transaction OTP
              </h2>
              <button
                onClick={handleCloseBeforeComplete}
                className="cursor-pointer">
                <CloseIcon color="#F04C4C" />
              </button>
            </div>

            <p className="mt-5 mb-10 font-normal body-sm text-(--color-text-body)">
              {twoFaMethod === "email"
                ? "Please enter the OTP code sent to your email to verify and complete this transaction. The code is valid for a short time."
                : "Please enter the OTP code gotten from authenticator app to verify and complete this transaction. The code is valid for a short time."}
            </p>

            <div className="mt-14 flex flex-col gap-6">
              <div className="space-y-3">
                <label className="block body-xs font-semibold text-(--color-text-heading)">
                  Enter 6-digit code
                </label>

                <OtpInput
                  digits={digits}
                  onChange={setDigits}
                  digitCount={DIGIT_COUNT}
                  hasError={touched && codeIncomplete}
                />

                {touched && codeIncomplete && (
                  <div className="flex justify-start items-start mt-6 gap-2">
                    <span className="body-xs text-(--color-text-error)">
                      Verification code is required
                    </span>
                  </div>
                )}
              </div>
            </div>

            {twoFaMethod === "email" ? (
              <>
                <p className="mt-6 mb-3 text-center cursor-auto font-normal body-sm text-(--color-text-body)">
                  Didn&rsquo;t receive the code?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendDisabled}
                    className="font-bold cursor-pointer text-(--color-text-active) disabled:opacity-60 disabled:cursor-not-allowed">
                    {resendLabel}
                  </button>
                </p>
                {resendError && (
                  <p className="mb-3 text-center body-xs text-(--color-text-error)">
                    {resendError}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-6 mb-3 text-center cursor-auto font-normal body-xs text-(--color-text-body)">
                Get code from 2fa application setup
              </p>
            )}

            <div className="flex items-center gap-4 mt-8 w-full">
              <Button onClick={handleCloseBeforeComplete} color="WHITE">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 px-4 text-nowrap">
                {submitting ? (
                  <div className="flex items-center justify-center">
                    <SpinnerIcon className="-ml-1 mr-3 h-5 w-5 text-white" />
                    <span>Processing...</span>
                  </div>
                ) : (
                  <span>Complete Transaction</span>
                )}
              </Button>
            </div>
          </div>
        )}

        {step === "failed" && (
          <div>
            <div className="w-full flex justify-between items-center">
              <h2 className="body-lg font-semibold text-(--color-text-heading)">
                Transaction Failed
              </h2>
              <button onClick={handleDone} className="cursor-pointer">
                <CloseIcon color="#F04C4C" />
              </button>
            </div>
            <div className="flex justify-center my-4">
              <div className="relative flex items-center justify-center w-60 h-60">
                <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
                <div className="absolute w-50 h-50 rounded-full shadow-lg opacity-80"></div>
                <div className="absolute w-40 h-40 rounded-full shadow-lg"></div>

                <div className="relative w-20 h-20 bg-[#F04C4C] rounded-full flex items-center justify-center shadow-sm z-10">
                  <svg
                    width="50"
                    height="50"
                    viewBox="0 0 39 39"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M29.2495 9.75L9.74951 29.25M29.2495 29.25L9.74951 9.75"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="5"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <p className="mt-6 mb-3 text-start cursor-auto font-normal body-md text-(--color-text-body)">
              {errorMessage ||
                "Something went wrong while processing your transaction. Please try again in a moment."}
            </p>

            <div className="flex gap-12 mt-8 pt-4">
              <button
                type="button"
                onClick={() => setStep("otp")}
                className="flex-1 rounded-sm bg-[#3C329D] px-4 py-3 body-xs font-semibold text-white flex items-center justify-center cursor-pointer">
                Try Again
              </button>
            </div>
          </div>
        )}

        {step === "success" && (
          <div>
            <div className="w-full flex justify-between items-center">
              <h2 className="body-lg font-semibold text-(--color-text-heading)">
                {successTitle}
              </h2>
              <button onClick={handleDone} className="cursor-pointer">
                <CloseIcon color="#F04C4C" />
              </button>
            </div>

            <div className="flex justify-center my-8">
              <div className="relative flex items-center justify-center w-60 h-60">
                <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
                <div className="absolute w-50 h-50 rounded-full shadow-lg opacity-80"></div>
                <div className="absolute w-40 h-40 rounded-full shadow-lg"></div>

                <div className="relative w-20 h-20 bg-[#69F0AE] rounded-full flex items-center justify-center shadow-sm z-10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-15 w-50 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <p className="mt-6 mb-3 text-start cursor-auto font-normal body-md text-(--color-text-body)">
              {successMessage}
            </p>

            <div className="flex gap-12 mt-8 pt-4">
              <button
                type="button"
                onClick={handleDone}
                className="flex-1 rounded-sm bg-[#3C329D] px-4 py-3 body-xs font-semibold text-white flex items-center justify-center cursor-pointer">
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
