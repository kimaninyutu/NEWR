import { useEffect, useRef, useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { twoFaService } from "@/api/services/two-fa.service";
import TwoFaModalShell from "./two-fa-modal-shell";
import TwoFaDigitInputs from "./two-fa-digit-inputs";
import TwoFaSuccessScreen from "./two-fa-success-screen";
import Button from "@/components/shared/form/button";

type Step = "info" | "code" | "backup" | "success";

interface TwoFaEmailSetupModalProps {
  onSetupComplete: (backupCodes: string[]) => void;
  onCancel?: () => void;
}

const TwoFaEmailSetupModal = ({
  onSetupComplete,
  onCancel,
}: TwoFaEmailSetupModalProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();

  const onCancelRef = useRef(onCancel);
  const completedRef = useRef(false);

  useEffect(() => {
    onCancelRef.current = onCancel;
  });

  useEffect(() => {
    return () => {
      if (!completedRef.current) onCancelRef.current?.();
    };
  }, []);

  const [step, setStep] = useState<Step>("info");
  const [setupChallengeToken, setSetupChallengeToken] = useState("");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [hasError, setHasError] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);

  const code = digits.join("");

  const title: Record<Step, string> = {
    info: "Email Verification",
    code: "Verification Code",
    backup: "Save Backup Codes",
    success: "2FA Enabled",
  };

  const { queryFn: startSetup, loading: isSendingCode } = useRequest(
    twoFaService.setup,
    "",
  );

  const { queryFn: confirmSetup, loading: isVerifying } = useRequest(
    twoFaService.confirmSetup,
    "",
  );

  const requestCode = (onDone: () => void) => {
    startSetup(
      { method: "email" },
      {
        onSuccess: (data) => {
          setSetupChallengeToken(data.setup_challenge_token);
          onDone();
        },
        onError: (message) => showError(message),
      },
    );
  };

  const handleContinue = () => requestCode(() => setStep("code"));

  const handleResend = () => {
    setDigits(["", "", "", "", "", ""]);
    setHasError(false);
    requestCode(() => {});
  };

  const handleCompleteSetup = () => {
    if (code.length < 6) return;
    setHasError(false);

    confirmSetup(
      { code, setup_challenge_token: setupChallengeToken },
      {
        onSuccess: (data) => {
          completedRef.current = true;
          setBackupCodes(data.backup_codes);
          setStep("backup");
          onSetupComplete(data.backup_codes);
        },
        onError: (message, _errors, rawError) => {
          const status = (rawError as { response?: { status?: number } })
            ?.response?.status;

          if (status === 410 || status === 429) {
            showError(message || "This code expired. Please request a new one.");
            setDigits(["", "", "", "", "", ""]);
            return;
          }

          setHasError(true);
          showError(message);
        },
      },
    );
  };

  const handleDone = () => {
    closeModal();
  };

  return (
    <TwoFaModalShell
      title={title[step]}
      showClose={step !== "success"}
      onClose={closeModal}>
      {step === "info" && (
        <div className="p-6 space-y-4">
          <p className="body-xs text-[#514A68]">
            Setup using email verification codes
          </p>

          <div className="space-y-5 my-8">
            <p className="body-xs text-[#363146]">
              We'll send a 6 digit code to your email everytime you sign up no
              extra app required.
            </p>
            <p className="body-xs text-[#363146]">
              A verification code will be sent to your inbox. Please enter it on
              the next screen.
            </p>
          </div>
          <Button
            onClick={handleContinue}
            disabled={isSendingCode}
            size="SMALL"
            className="w-full">
            {isSendingCode ? "Sending..." : "Continue"}
          </Button>
        </div>
      )}

      {step === "code" && (
        <div className="p-6 space-y-5">
          <p className="body-xs text-(--color-text-body) mb-6">
            Please enter the verification code sent to your email to verify and
            complete the 2FA setup. The code is valid for a short time.
          </p>

          <div>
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

          <p className="body-xs text-center text-(--color-text-caption) my-6">
            Didn't receive the code?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={isSendingCode}
              className="text-[#3C329D] font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
              {isSendingCode ? "Resending..." : "Resend Code"}
            </button>
          </p>

          <Button
            onClick={handleCompleteSetup}
            disabled={isVerifying || code.length < 6}
            size="SMALL"
            className="w-full">
            {isVerifying ? "Verifying..." : "Complete Setup"}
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
          <Button
            onClick={() => setStep("success")}
            size="SMALL"
            className="w-full">
            Continue
          </Button>
        </div>
      )}

      {step === "success" && (
        <TwoFaSuccessScreen
          message="Your account is now secured with two-factor authentication."
          onDone={handleDone}
        />
      )}
    </TwoFaModalShell>
  );
};

export default TwoFaEmailSetupModal;
