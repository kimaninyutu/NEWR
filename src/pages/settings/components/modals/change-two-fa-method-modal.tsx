import { useEffect, useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { twoFaService } from "@/api/services/two-fa.service";
import TwoFaModalShell from "./two-fa-modal-shell";
import TwoFaDigitInputs from "./two-fa-digit-inputs";
import TwoFaSuccessScreen from "./two-fa-success-screen";
import { buildQrImageUrl } from "./two-fa-qr";
import Button from "@/components/shared/form/button";

type Step =
  | "select"
  | "verify-current"
  | "qr"
  | "verify-new"
  | "backup"
  | "success";

interface ChangeTwoFaMethodModalProps {
  currentMethod: "email" | "app";
  onChanged: (method: "email" | "app", backupCodes: string[]) => void;
}

const ChangeTwoFaMethodModal = ({
  currentMethod,
  onChanged,
}: ChangeTwoFaMethodModalProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();

  const [step, setStep] = useState<Step>("select");
  const [newMethod, setNewMethod] = useState<"email" | "app">(
    currentMethod === "email" ? "app" : "email",
  );

  const [stepUpToken, setStepUpToken] = useState<string | null>(null);
  const [setupChallengeToken, setSetupChallengeToken] = useState("");

  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [hasError, setHasError] = useState(false);
  const [copied, setCopied] = useState(false);

  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState("");

  const code = digits.join("");

  const title: Record<Step, string> = {
    select: "Change 2FA Method",
    "verify-current": "Verification Code",
    qr: "Scan QR Code",
    "verify-new": "Verification Code",
    backup: "Save Backup Codes",
    success: "2FA Method Changed",
  };

  const { queryFn: startStepUp, loading: isStartingStepUp } = useRequest(
    twoFaService.startStepUp,
    "",
  );

  const { queryFn: setupNewMethod, loading: isSubmittingCurrent } = useRequest(
    twoFaService.setup,
    "",
  );

  const { queryFn: confirmNewMethod, loading: isSubmittingNew } = useRequest(
    twoFaService.confirmSetup,
    "",
  );

  const restart = () => {
    setStep("select");
    setStepUpToken(null);
    setSetupChallengeToken("");
    setDigits(["", "", "", "", "", ""]);
    setHasError(false);
  };

  const continueFromSelect = () => {
    if (currentMethod === "email") {
      startStepUp(undefined, {
        onSuccess: (data) => {
          setStepUpToken(data.step_up_challenge_token);
          setStep("verify-current");
        },
        onError: (message) => showError(message),
      });
      return;
    }
    setStep("verify-current");
  };

  const resendStepUpCode = () => {
    setDigits(["", "", "", "", "", ""]);
    setHasError(false);
    startStepUp(undefined, {
      onSuccess: (data) => setStepUpToken(data.step_up_challenge_token),
      onError: (message) => showError(message),
    });
  };

  const submitCurrentVerification = () => {
    if (code.length < 6) return;

    setupNewMethod(
      {
        method: newMethod,
        current_2fa_code: code,
        ...(stepUpToken ? { current_2fa_challenge_token: stepUpToken } : {}),
      },
      {
        onSuccess: (data) => {
          setSetupChallengeToken(data.setup_challenge_token);
          setDigits(["", "", "", "", "", ""]);
          setHasError(false);

          if (newMethod === "app") {
            setSecret(data.secret ?? "");
            setOtpauthUrl(data.otpauth_url ?? "");
            setStep("qr");
          } else {
            setStep("verify-new");
          }
        },
        onError: (message, _errors, rawError) => {
          const status = (rawError as { response?: { status?: number } })
            ?.response?.status;

          if (status === 410 || status === 429) {
            showError(message || "This verification code expired. Please start again.");
            restart();
            return;
          }

          setHasError(true);
          showError(message);
        },
      },
    );
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(secret).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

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

  const submitNewVerification = () => {
    if (code.length < 6) return;

    confirmNewMethod(
      { code, setup_challenge_token: setupChallengeToken },
      {
        onSuccess: (data) => {
          setBackupCodes(data.backup_codes);
          setStep("backup");
          onChanged(newMethod, data.backup_codes);
        },
        onError: (message, _errors, rawError) => {
          const status = (rawError as { response?: { status?: number } })
            ?.response?.status;

          if (status === 410 || status === 429) {
            showError(message || "This verification code expired. Please start again.");
            restart();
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
      {step === "select" && (
        <div className="px-6 pb-6">
          <p className="body-xs text-[#514A68] mt-3">
            Setup 2FA using another method
          </p>
          <p className="body-xs text-(--color-text-body) my-8">
            Select your preferred 2FA Method
          </p>

          <div className="space-y-8 mb-5">
            {/* Email Verification */}
            <div
              onClick={() => currentMethod !== "email" && setNewMethod("email")}
              className={`flex items-center justify-between gap-3 p-4 border rounded-lg transition-colors ${
                currentMethod === "email"
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              } ${newMethod === "email" ? "border-[#3C329D]" : "border-[#DFDFEA]"}`}>
              <div className="flex flex-col items-start gap-1">
                <div className="flex items-center gap-1">
                  <img
                    src="/assets/svg/mail.svg"
                    className="h-5 w-5 shrink-0"
                    alt=""
                  />
                  <p className="body-xs font-medium text-[#1D1A27]">
                    Email Verification
                  </p>
                </div>
                <p className="body-xs text-[#514A68] mt-0.5">
                  We'll send a 6 digit code to your email everytime you sign up
                  no extra app required
                </p>
              </div>
              <div
                className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                  currentMethod === "email" || newMethod === "email"
                    ? "bg-[#3C329D] border-none"
                    : "border-gray-300"
                }`}>
                {(currentMethod === "email" || newMethod === "email") && (
                  <div className="w-3 h-3 rounded-full bg-white"></div>
                )}
              </div>
            </div>

            {/* Authentication App */}
            <div
              onClick={() => currentMethod !== "app" && setNewMethod("app")}
              className={`flex items-center justify-between gap-3 p-4 border rounded-lg transition-colors ${
                currentMethod === "app"
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              } ${newMethod === "app" ? "border-[#3C329D]" : "border-[#DFDFEA]"}`}>
              <div className="flex flex-col items-start gap-1">
                <div className="flex items-center gap-1">
                  <img
                    src="/assets/svg/phone.svg"
                    className="h-5 w-5 shrink-0"
                    alt=""
                  />
                  <p className="body-xs font-medium text-[#1D1A27]">
                    Authentication App
                  </p>
                </div>
                <p className="body-xs text-[#514A68] mt-0.5">
                  Use an authenticator app like Google Authenticator to generate
                  time-based codes
                </p>
              </div>
              <div
                className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                  currentMethod === "app" || newMethod === "app"
                    ? "bg-[#3C329D] border-none"
                    : "border-gray-300"
                }`}>
                {(currentMethod === "app" || newMethod === "app") && (
                  <div className="w-3 h-3 rounded-full bg-white"></div>
                )}
              </div>
            </div>
          </div>

          <Button
            onClick={continueFromSelect}
            disabled={isStartingStepUp}
            size="SMALL"
            className="w-full">
            {isStartingStepUp ? "Please wait..." : "Continue"}
          </Button>
        </div>
      )}

      {step === "verify-current" && (
        <div className="px-6 pb-6">
          {currentMethod === "email" ? (
            <p className="body-xs text-(--color-text-body) my-6">
              Please enter the verification code sent to your email to verify
              and change the 2FA method. The code is valid for a short time.
            </p>
          ) : (
            <p className="body-sm text-(--color-text-body) my-6">
              Enter the 6-digit code from your authenticator app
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

          {currentMethod === "email" && (
            <p className="body-xs text-center text-(--color-text-caption) mb-5">
              Didn't receive the code?{" "}
              <button
                type="button"
                onClick={resendStepUpCode}
                disabled={isStartingStepUp}
                className="text-[#3C329D] font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
                {isStartingStepUp ? "Resending..." : "Resend code"}
              </button>
            </p>
          )}

          <Button
            onClick={submitCurrentVerification}
            disabled={isSubmittingCurrent || code.length < 6}
            size="SMALL"
            className="w-full">
            {isSubmittingCurrent ? "Verifying..." : "Verify Code"}
          </Button>
        </div>
      )}

      {step === "qr" && (
        <div className="px-6 pb-6">
          <p className="body-xs text-[#514A68] mt-1 mb-4">
            Open your authenticator app and scan this code
          </p>

          <div className="flex justify-center my-4">
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt="QR code"
                className="w-36 h-36 rounded-xl"
              />
            )}
          </div>

          <div className="mt-5 mb-4">
            <p className="body-xs-semibold text-[#1D1A27] mb-2">
              Can't scan? Enter this key manually
            </p>
            <div className="flex items-center gap-2 border border-[#EEEEF4] rounded-lg px-3 py-2.5">
              <span className="flex-1 body-xs font-mono text-(--color-text-body) break-all select-all">
                {secret}
              </span>
              <button
                type="button"
                onClick={handleCopySecret}
                className="shrink-0 text-(--color-text-caption) hover:text-[#3C329D] transition-colors">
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

          <ul className="space-y-1.5 mb-6">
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
            onClick={() => setStep("verify-new")}
            size="SMALL"
            className="w-full">
            Continue
          </Button>
        </div>
      )}

      {step === "verify-new" && (
        <div className="px-6 pb-6">
          {newMethod === "app" ? (
            <p className="body-xs text-(--color-text-body) my-6">
              Enter the 6-digit code from your authenticator app to confirm
              setup.
            </p>
          ) : (
            <p className="body-sm text-(--color-text-body) my-6">
              Please enter the verification code sent to your email to complete
              the setup. The code is valid for a short time.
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

          <Button
            onClick={submitNewVerification}
            disabled={isSubmittingNew || code.length < 6}
            size="SMALL"
            className="w-full">
            {isSubmittingNew ? "Verifying..." : "Verify Code"}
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
          message={`You have successfully changed your two-factor authentication method to ${
            newMethod === "app" ? "Authenticator App" : "Email Verification"
          }.`}
          onDone={handleDone}
        />
      )}
    </TwoFaModalShell>
  );
};

export default ChangeTwoFaMethodModal;
