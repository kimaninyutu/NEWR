import { useEffect, useState } from "react";
import axios from "axios";
import OtpInput from "@/components/shared/otp-input";
import Button from "@/components/shared/form/button";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { BillDialog } from "../shared/components";

// A 429 on resend says how long to wait, in Retry-After or in the message
// ("Please wait 19 seconds..."). Returns 0 when it says neither.
function retryAfterSeconds(failure: unknown) {
  const cause = failure instanceof Error ? failure.cause : failure;
  if (axios.isAxiosError(cause)) {
    const header = Number(cause.response?.headers?.["retry-after"]);
    if (header > 0) return Math.ceil(header);
  }
  const match = getErrorMessage(failure).match(/(\d+)\s*seconds?/i);
  return match ? Number(match[1]) : 0;
}

export default function BillPaymentOtp({
  onCancel,
  onConfirm,
  onResend,
  processing = false,
}: {
  onCancel: () => void;
  onConfirm: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  processing?: boolean;
}) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  const confirm = async () => {
    if (busy || !/^\d{6}$/.test(digits.join(""))) return;
    setBusy(true);
    setError("");
    try {
      await onConfirm(digits.join(""));
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const resend = async () => {
    if (busy || cooldown > 0) return;
    setBusy(true);
    setResending(true);
    setError("");
    try {
      await onResend();
      setDigits(Array(6).fill(""));
    } catch (failure) {
      // Count down the wait the backend returns instead of a static message.
      const wait = retryAfterSeconds(failure);
      if (wait > 0) setCooldown(wait);
      else setError(getErrorMessage(failure));
    } finally {
      setBusy(false);
      setResending(false);
    }
  };
  return (
    <BillDialog
      title="Transaction OTP"
      hidden={processing}
      onClose={() => {
        if (!busy) onCancel();
      }}
    >
      <p className="mb-7 body-sm text-(--color-text-caption)">
        Please enter the OTP code sent to your email to verify and complete this
        transaction. The code is valid for a short time.
      </p>
      <p className="mb-3 body-sm-medium">Enter 6-digit code</p>
      <OtpInput
        digits={digits}
        onChange={(value) => {
          setDigits(value);
          setError("");
        }}
        hasError={!!error}
        className="[&_input]:min-w-0 [&_input]:flex-1"
      />
      {error && (
        <p role="alert" className="mt-3 body-xs text-(--color-text-error)">
          {error}
        </p>
      )}
      <p className="my-7 text-center body-xs">
        Didn't receive the code?{" "}
        <button
          type="button"
          disabled={busy || cooldown > 0}
          onClick={resend}
          className="text-(--color-text-active) disabled:text-(--color-text-caption)"
        >
          {resending
            ? "Resending..."
            : cooldown > 0
              ? `Resend code in ${cooldown}s`
              : "Resend code"}
        </button>
      </p>
      <div className="grid grid-cols-2 gap-6">
        <Button size="SMALL" color="WHITE" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          size="SMALL"
          className="px-2 whitespace-nowrap body-xs"
          disabled={busy || digits.some((digit) => !digit)}
          onClick={confirm}
        >
          Complete Transaction
        </Button>
      </div>
    </BillDialog>
  );
}
