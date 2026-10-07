import { useEffect, useRef, useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { twoFaService } from "@/api/services/two-fa.service";
import TwoFaModalShell from "./two-fa-modal-shell";
import TwoFaDigitInputs from "./two-fa-digit-inputs";
import TwoFaSuccessScreen from "./two-fa-success-screen";
import { buildQrImageUrl } from "./two-fa-qr";
import Button from "@/components/shared/form/button";

type Step = "qr" | "code" | "backup" | "success";

interface TwoFaAppSetupModalProps {
  onSetupComplete: (backupCodes: string[]) => void;
  onCancel?: () => void;
}

const TwoFaAppSetupModal = ({
  onSetupComplete,
  onCancel,
}: TwoFaAppSetupModalProps) => {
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

  const [step, setStep] = useState<Step>("qr");
  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [setupChallengeToken, setSetupChallengeToken] = useState("");
  const [copied, setCopied] = useState(false);

  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [hasError, setHasError] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState("");

  const code = digits.join("");

  const title: Record<Step, string> = {
    qr: "Scan QR Code",
    code: "Verify 2FA Setup",
    backup: "Save Backup Codes",
    success: "2FA Enabled",
  };

  const { queryFn: startSetup, loading: isLoadingSetup } = useRequest(
    twoFaService.setup,
    "",
  );

  const { queryFn: confirmSetup, loading: isVerifying } = useRequest(
    twoFaService.confirmSetup,
    "",
  );

  const fetchSetup = () => {
    startSetup(
      { method: "app" },
      {
        onSuccess: (data) => {
          setSecret(data.secret ?? "");
          setOtpauthUrl(data.otpauth_url ?? "");
          setSetupChallengeToken(data.setup_challenge_token);
        },
        onError: (message) => {
          showError(message);
          closeModal();
        },
      },
    );
  };

  useEffect(() => {
    fetchSetup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!otpauthUrl) return;
    let ignore = false;
    buildQrImageUrl(otpauthUrl)
      .then((url) => {
        if (!ignore) setQrDataUrl(url);
      })
      .catch(() => {
        if (!ignore) showError("Failed to generate QR code");
      });
    return () => {
      ignore = true;
    };
  }, [otpauthUrl, showError]);

  const handleCopySecret = () => {
    navigator.clipboard.writeText(secret).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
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
            showError(message || "This setup session expired. Please start again.");
            closeModal();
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
      {step === "qr" && (
        <div className="px-6 pb-6">
          <p className="body-xs text-[#514A68] mt-1 mb-4">
            Open your authenticator app and scan this code
          </p>

          <div className="flex justify-center my-6">
            <div className="relative w-36 h-36">
              {!isLoadingSetup && qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="QR code"
                  className="absolute inset-0 w-full h-full rounded-xl"
                />
              )}
            </div>
          </div>

          <div className="mt-5 mb-4">
            <p className="body-xs-semibold text-[#1D1A27] mb-2 text-start">
              Can't scan? Enter this key manually
            </p>
            <div className="flex items-center gap-2 border border-[#EEEEF4] rounded-lg px-3 py-2.5">
              <span className="flex-1 body-xs font-mono text-(--color-text-body) break-all select-all">
                {secret}
              </span>
              <button
                type="button"
                onClick={handleCopySecret}
                disabled={isLoadingSetup}
                className="shrink-0 text-(--color-text-caption) hover:text-[#3C329D] transition-colors disabled:opacity-40">
                {copied ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <ul className="space-y-1.5 my-6">
            <li className="body-xs text-[#514A68] flex items-start gap-2">
              <span className="shrink-0 mt-0.5">•</span>
              Open your authenticator app (Google Authenticator, Authy, etc.)
            </li>
            <li className="body-xs text-[#514A68] flex items-start gap-2">
              <span className="shrink-0 mt-0.5">•</span>
              Scan the QR code or enter the secret key manually
            </li>
            <li className="body-xs text-[#514A68] flex items-start gap-2">
              <span className="shrink-0 mt-0.5">•</span>
              Click continue and enter the code to verify
            </li>
          </ul>

          <Button
            onClick={() => setStep("code")}
            disabled={isLoadingSetup || !setupChallengeToken}
            size="SMALL"
            className="w-full">
            Continue
          </Button>
        </div>
      )}

      {step === "code" && (
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) my-6">
            Enter the 6-digit code from your authenticator app
          </p>

          <div className="mb-5">
            <p className="body-xs-semibold text-(--color-text-body) mb-3">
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

          <button
            onClick={handleCompleteSetup}
            disabled={isVerifying || code.length < 6}
            className="w-full py-3.5 rounded-lg bg-[#3C329D] body-sm font-medium text-white hover:bg-[#282170] transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
            {isVerifying ? "Verifying..." : "Complete Setup"}
          </button>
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
          <button
            onClick={() => setStep("success")}
            className="w-full py-3.5 rounded-lg bg-[#3C329D] body-sm font-medium text-white hover:bg-[#282170] transition-colors">
            Continue
          </button>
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

export default TwoFaAppSetupModal;
