import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { settingsService } from "@/api/services/settings.service";
import { clearAuthUser } from "@/utils/lib/store/auth-store/authSlice";
import { clearBusinessData } from "@/utils/lib/store/business-store/businessSlice";
import Button from "@/components/shared/form/button";
import TwoFaModalShell from "./two-fa-modal-shell";
import TwoFaDigitInputs from "./two-fa-digit-inputs";

type Step = "confirm" | "code" | "blocked";

const formatCountdown = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

const DeleteAccountModal = () => {
  const { closeModal } = useModal();
  const { showError } = useToast();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("confirm");
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [hasCodeError, setHasCodeError] = useState(false);
  const [isCodeInvalidated, setIsCodeInvalidated] = useState(false);
  const [blockedMessage, setBlockedMessage] = useState("");

  const code = digits.join("");

  const { queryFn: requestChallenge, loading: isRequestingChallenge } =
    useRequest(settingsService.requestAccountDeletion, "");

  const { queryFn: confirmDeletion, loading: isConfirmingDeletion } =
    useRequest(settingsService.confirmAccountDeletion, "");

  useEffect(() => {
    if (!expiresAt) return;

    const tick = () => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);
      if (remaining === 0) setIsCodeInvalidated(true);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const title: Record<Step, string> = {
    confirm: "Delete Account",
    code: "Verification Code",
    blocked: "Can't Delete Account",
  };

  const handleRequestChallenge = () => {
    requestChallenge(undefined, {
      onSuccess: (data) => {
        setChallengeToken(data.challenge_token);
        setExpiresAt(data.expires_at);
        setDigits(["", "", "", "", "", ""]);
        setHasCodeError(false);
        setIsCodeInvalidated(false);
        setStep("code");
      },
      onError: (message, _errors, rawError) => {
        const status = (rawError as { response?: { status?: number } })?.response?.status;
        if (status === 409) {
          setBlockedMessage(message);
          setStep("blocked");
          return;
        }
        showError(message);
      },
    });
  };

  const handleResend = () => {
    setDigits(["", "", "", "", "", ""]);
    setHasCodeError(false);
    handleRequestChallenge();
  };

  const handleConfirmDeletion = () => {
    if (code.length < 6 || !challengeToken) return;

    confirmDeletion(
      { code, challenge_token: challengeToken },
      {
        onSuccess: () => {
          closeModal();
          dispatch(clearAuthUser());
          dispatch(clearBusinessData());
          navigate("/auth/login", { replace: true });
        },
        onError: (message, _errors, rawError) => {
          const status = (rawError as { response?: { status?: number } })?.response?.status;

          if (status === 409) {
            setBlockedMessage(message);
            setStep("blocked");
            return;
          }

          if (status === 410 || status === 429) {
            setChallengeToken(null);
            setExpiresAt(null);
            setDigits(["", "", "", "", "", ""]);
            setIsCodeInvalidated(true);
            showError(message);
            return;
          }

          setHasCodeError(true);
          showError(message);
        },
      },
    );
  };

  return (
    <TwoFaModalShell title={title[step]} onClose={closeModal}>
      {step === "confirm" && (
        <div className="px-6 pb-6">
          <p className="body-xs text-[#514A68] mt-1 mb-6">
            Permanently remove your personal login
          </p>

          <div className="space-y-3 mb-8">
            <p className="body-sm text-(--color-text-body)">
              This deletes your own login only — it does not delete your
              company, its wallets, or its transaction history.
            </p>
            <p className="body-sm text-(--color-text-body)">
              We'll email a 6-digit code to verify it's you. This action
              cannot be undone once confirmed.
            </p>
          </div>

          <Button
            onClick={handleRequestChallenge}
            disabled={isRequestingChallenge}
            size="SMALL"
            className="w-full">
            {isRequestingChallenge ? "Sending code..." : "Continue"}
          </Button>
        </div>
      )}

      {step === "code" && (
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) my-6">
            Enter the 6-digit code sent to your email to confirm account
            deletion.
          </p>

          <div className="my-8">
            <div className="flex items-center justify-between mb-3">
              <p className="body-xs-semibold text-(--color-text-body)">
                Enter 6-digit code
              </p>
              {secondsLeft !== null && !isCodeInvalidated && (
                <p className="body-xs text-(--color-text-caption)">
                  Expires in {formatCountdown(secondsLeft)}
                </p>
              )}
            </div>
            <TwoFaDigitInputs
              digits={digits}
              onChange={(next) => {
                setDigits(next);
                setHasCodeError(false);
              }}
              hasError={hasCodeError}
            />
            {isCodeInvalidated && (
              <p className="body-xs text-[#FF2454] mt-2">
                This code has expired. Request a new one below.
              </p>
            )}
          </div>

          <p className="body-xs text-center text-(--color-text-caption) mb-5">
            Didn't receive the code?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={isRequestingChallenge}
              className="text-[#3C329D] font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
              {isRequestingChallenge ? "Resending..." : "Resend Code"}
            </button>
          </p>

          <Button
            onClick={handleConfirmDeletion}
            disabled={
              isConfirmingDeletion ||
              code.length < 6 ||
              !challengeToken ||
              isCodeInvalidated
            }
            size="SMALL"
            className="w-full">
            {isConfirmingDeletion ? "Deleting..." : "Delete Account"}
          </Button>
        </div>
      )}

      {step === "blocked" && (
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) my-6">
            {blockedMessage ||
              "You're the last active super-admin on one of your companies. Please arrange for another super-admin before deleting this login."}
          </p>
          <Button onClick={closeModal} size="SMALL" className="w-full">
            Close
          </Button>
        </div>
      )}
    </TwoFaModalShell>
  );
};

export default DeleteAccountModal;
