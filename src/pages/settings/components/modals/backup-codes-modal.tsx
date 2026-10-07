import { useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { twoFaService } from "@/api/services/two-fa.service";
import TwoFaModalShell from "./two-fa-modal-shell";
import TwoFaDigitInputs from "./two-fa-digit-inputs";
import Button from "@/components/shared/form/button";

type Step = "info" | "code" | "backup";

interface BackupCodesModalProps {
  method: "email" | "app";
}

const BackupCodesModal = ({ method }: BackupCodesModalProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();

  const [step, setStep] = useState<Step>("info");
  const [stepUpToken, setStepUpToken] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [hasError, setHasError] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);

  const code = digits.join("");

  const title = step === "backup" ? "New Backup Codes" : "Regenerate Backup Codes";

  const { queryFn: startStepUp, loading: isStartingStepUp } = useRequest(
    twoFaService.startStepUp,
    "",
  );

  const { queryFn: regenerate, loading: isRegenerating } = useRequest(
    twoFaService.regenerateBackupCodes,
    "",
  );

  const handleRegenerate = () => {
    if (step === "info") {
      if (method === "app") {
        setStep("code");
        return;
      }
      startStepUp(undefined, {
        onSuccess: (data) => {
          setStepUpToken(data.step_up_challenge_token);
          setStep("code");
        },
        onError: (message) => showError(message),
      });
      return;
    }

    if (code.length < 6) return;

    regenerate(
      {
        current_2fa_code: code,
        ...(stepUpToken ? { current_2fa_challenge_token: stepUpToken } : {}),
      },
      {
        onSuccess: (data) => {
          setBackupCodes(data.backup_codes);
          setStep("backup");
        },
        onError: (message, _errors, rawError) => {
          const status = (rawError as { response?: { status?: number } })
            ?.response?.status;

          if ((status === 410 || status === 429) && method === "email") {
            showError(message || "This code expired. Please request a new one.");
            setDigits(["", "", "", "", "", ""]);
            setStepUpToken(null);
            return;
          }

          setHasError(true);
          showError(message);
        },
      },
    );
  };

  const handleResend = () => {
    setDigits(["", "", "", "", "", ""]);
    setHasError(false);
    startStepUp(undefined, {
      onSuccess: (data) => setStepUpToken(data.step_up_challenge_token),
      onError: (message) => showError(message),
    });
  };

  const isLoading = isStartingStepUp || isRegenerating;

  return (
    <TwoFaModalShell
      title={title}
      showClose={step !== "backup"}
      onClose={closeModal}>
      {step === "info" && (
        <div className="p-6">
          <p className="body-xs text-[#514A68] mt-2">
            Get new set of backup codes
          </p>

          <div className="space-y-5 my-5">
            <p className="body-xs text-[#363146]">
              You're about to create a new set of backup codes.
            </p>
            <p className="body-xs text-[#363146]">
              Your current backup codes will stop working once this is complete.
              Make sure you save the new codes once this is completed
            </p>
          </div>
          <Button
            onClick={handleRegenerate}
            disabled={isLoading}
            size="SMALL"
            className="w-full">
            {isLoading ? "Please wait..." : "Regenerate Codes"}
          </Button>
        </div>
      )}

      {step === "code" && (
        <div className="px-6 pb-6">
          {method === "email" ? (
            <p className="body-xs text-(--color-text-body) my-6">
              We've sent a verification code to your email. Enter it below to
              regenerate your backup codes.
            </p>
          ) : (
            <p className="body-xs text-(--color-text-body) my-6">
              Enter the 6-digit code from your authenticator app to regenerate
              your backup codes.
            </p>
          )}

          <div className="mb-5">
            <p className="body-xs-medium text-(--color-text-body) mb-3">
              Enter 6-digit code
            </p>
            <TwoFaDigitInputs
              digits={digits}
              onChange={(next) => {
                setDigits(next);
                setHasError(false);
              }}
              hasError={hasError}
            />
          </div>

          {method === "email" && (
            <p className="body-xs text-center text-(--color-text-caption) my-8">
              Didn't receive the code?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={isLoading}
                className="text-[#3C329D] font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
                {isLoading ? "Resending..." : "Resend Code"}
              </button>
            </p>
          )}

          <Button
            onClick={handleRegenerate}
            disabled={isLoading || code.length < 6}
            size="SMALL"
            className="w-full">
            {isRegenerating ? "Verifying..." : "Regenerate Codes"}
          </Button>
        </div>
      )}

      {step === "backup" && (
        <div className="p-6 space-y-4">
          <p className="body-xs text-(--color-text-body) my-8">
            Save these in a safe place. Your old codes have been invalidated.
            Each code can only be used once.
          </p>
          <div className="grid grid-cols-2 gap-6">
            {backupCodes.map((c, i) => (
              <div
                key={i}
                className="px-3 py-3 bg-[#F8F8FB] rounded-lg text-center body-xs font-medium text-(--color-text-body) tracking-widest">
                {c}
              </div>
            ))}
          </div>
          <Button onClick={closeModal} size="SMALL" className="w-full">
            Done
          </Button>
        </div>
      )}
    </TwoFaModalShell>
  );
};

export default BackupCodesModal;
