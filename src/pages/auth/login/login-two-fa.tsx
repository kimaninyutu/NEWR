import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import AuthLayout from "@/components/layout/auth-layout";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import TwoFaDigitInputs from "@/pages/settings/components/modals/two-fa-digit-inputs";
import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import { useToast } from "@/utils/hooks/useToast";
import { setAuthUser } from "@/utils/lib/store/auth-store/authSlice";
import { clearBusinessData } from "@/utils/lib/store/business-store/businessSlice";
import type { TwoFaMethod } from "@/utils/lib/types/two-fa.types";
import type { LoginSuccessData } from "@/utils/lib/types/user.types";
import { getRedirect } from "@/utils/lib/auth-redirect";
import { markActivity } from "@/utils/lib/session";

interface LoginTwoFaLocationState {
  challengeToken: string;
  twoFaMethod: TwoFaMethod;
}

const LoginTwoFaPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showError } = useToast();
  const location = useLocation();
  const state = location.state as LoginTwoFaLocationState | null;

  const [useBackupCode, setUseBackupCode] = useState(false);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [backupCode, setBackupCode] = useState("");
  const [hasError, setHasError] = useState(false);

  const { queryFn: verifyCode, loading } = useRequest(
    apiService.loginTwoFa,
    "",
  );

  // Can only land here from a login/SSO response that returned a challenge —
  // refreshing or navigating in directly has nothing to verify against.
  if (!state?.challengeToken) {
    return <Navigate to="/auth/login" replace />;
  }

  const code = useBackupCode ? backupCode.trim().toUpperCase() : digits.join("");
  const canSubmit = useBackupCode ? code.length >= 10 : code.length === 6;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setHasError(false);

    verifyCode(
      { challenge_token: state.challengeToken, code },
      {
        onSuccess: (data) => {
          const {
            account: user,
            token,
            is_verified,
            refresh_token,
            idle_timeout_seconds,
          } = data as LoginSuccessData;
          dispatch(clearBusinessData());
          markActivity();
          dispatch(
            setAuthUser({
              user,
              token,
              is_verified,
              refresh_token,
              idle_timeout_seconds,
            }),
          );
          navigate(getRedirect(location.search), { replace: true });
        },
        onError: (message, _errors, rawError) => {
          const status = (rawError as { response?: { status?: number } })
            ?.response?.status;

          if (status === 401) {
            showError(
              message ||
                "This code expired or ran out of attempts. Please log in again.",
            );
            navigate(`/auth/login${location.search}`, { replace: true });
            return;
          }

          setHasError(true);
          showError(message);
        },
      },
    );
  };

  return (
    <AuthLayout
      title="Verification Code"
      message={
        state.twoFaMethod === "email"
          ? "Enter the 6-digit code sent to your email to finish logging in."
          : "Enter the 6-digit code from your authenticator app to finish logging in."
      }>
      <div className="space-y-6 mb-8">
        {useBackupCode ? (
          <Input
            name="backup_code"
            label="Backup Code"
            placeholder="ABCDE-FG234"
            value={backupCode}
            hasError={hasError}
            onChange={(e) => {
              setBackupCode(e.target.value);
              setHasError(false);
            }}
          />
        ) : (
          <div>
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
        )}

        <button
          type="button"
          onClick={() => {
            setUseBackupCode((v) => !v);
            setHasError(false);
          }}
          className="body-sm font-semibold text-[#3C329D]">
          {useBackupCode
            ? "Use your 6-digit code instead"
            : "Use a backup code instead"}
        </button>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={loading || !canSubmit}
        className="w-full">
        {loading ? "Verifying..." : "Verify & Continue"}
      </Button>
    </AuthLayout>
  );
};

export default LoginTwoFaPage;
