import { useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { twoFaService } from "@/api/services/two-fa.service";
import TwoFaModalShell from "./two-fa-modal-shell";
import TwoFaDigitInputs from "./two-fa-digit-inputs";
import TwoFaSuccessScreen from "./two-fa-success-screen";
import Button from "@/components/shared/form/button";

type Step = "confirm" | "code" | "success";

interface DisableTwoFaModalProps {
  method: "email" | "app";
  onDisabled: () => void;
}

const DisableTwoFaModal = ({ method, onDisabled }: DisableTwoFaModalProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();

  const [step, setStep] = useState<Step>("confirm");
  const [stepUpToken, setStepUpToken] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [hasError, setHasError] = useState(false);

  const code = digits.join("");

  const title: Record<Step, string> = {
    confirm: "Disable 2FA",
    code: "Verification Code",
    success: "2FA Disabled",
  };

  const { queryFn: startStepUp, loading: isStartingStepUp } = useRequest(
    twoFaService.startStepUp,
    "",
  );

  const { queryFn: disable, loading: isDisabling } = useRequest(
    twoFaService.disable,
    "",
  );

  const handleProceedToCode = () => {
    if (method === "email") {
      startStepUp(undefined, {
        onSuccess: (data) => {
          setStepUpToken(data.step_up_challenge_token);
          setStep("code");
        },
        onError: (message) => showError(message),
      });
      return;
    }
    setStep("code");
  };

  const handleResend = () => {
    setDigits(["", "", "", "", "", ""]);
    setHasError(false);
    startStepUp(undefined, {
      onSuccess: (data) => setStepUpToken(data.step_up_challenge_token),
      onError: (message) => showError(message),
    });
  };

  const handleDisable = () => {
    if (code.length < 6) return;

    disable(
      {
        current_2fa_code: code,
        ...(stepUpToken ? { current_2fa_challenge_token: stepUpToken } : {}),
      },
      {
        onSuccess: () => {
          onDisabled();
          setStep("success");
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

  const handleDone = () => {
    closeModal();
  };

  return (
    <TwoFaModalShell
      title={title[step]}
      showClose={step !== "success"}
      onClose={closeModal}>
      {step === "confirm" && (
        <div className="px-6 pb-6">
          <p className="body-xs text-[#514A68] mt-1 mb-6">
            Deactivate 2FA on your account
          </p>

          <div className="space-y-3 mb-8">
            <p className="body-sm text-(--color-text-body)">
              Are you sure you want to deactivate 2FA?
            </p>
            <p className="body-sm text-(--color-text-body)">
              Disabling 2FA will make your account more vulnerable to
              unauthorized access.
            </p>
          </div>

          <Button
            onClick={handleProceedToCode}
            disabled={isStartingStepUp}
            size="SMALL"
            className="w-full">
            {isStartingStepUp ? "Please wait..." : "Deactivate 2FA"}
          </Button>
        </div>
      )}

      {step === "code" && (
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) my-6">
            {method === "email"
              ? "Enter the 6-digit code sent to your email to disable 2FA."
              : "Enter the 6-digit code from your authenticator app"}
          </p>

          <div className="my-8">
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

          {method === "email" && (
            <p className="body-xs text-center text-(--color-text-caption) mb-5">
              Didn't receive the code?{" "}
              <button
                onClick={handleResend}
                disabled={isStartingStepUp}
                className="w-full text-[#3C329D]">
                {isStartingStepUp ? "Resending..." : "Resend Code"}
              </button>
            </p>
          )}

          <Button
            onClick={handleDisable}
            disabled={isDisabling || code.length < 6}
            size="SMALL"
            className="w-full ">
            {isDisabling ? "Disabling..." : "Disable 2FA"}
          </Button>
        </div>
      )}

      {step === "success" && (
        <TwoFaSuccessScreen
          message="You have successfully disabled the two-factor authentication on your account"
          onDone={handleDone}
        />
      )}
    </TwoFaModalShell>
  );
};

export default DisableTwoFaModal;
