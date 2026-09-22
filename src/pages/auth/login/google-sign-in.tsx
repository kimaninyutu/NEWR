import { useRef } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import { useToast } from "@/utils/hooks/useToast";
import type { LoginResponseData } from "@/utils/lib/types/user.types";
import { setAuthUser } from "@/utils/lib/store/auth-store/authSlice";
import { clearBusinessData } from "@/utils/lib/store/business-store/businessSlice";
import { getErrorMessage } from "@/utils/lib/error-utils";

interface GoogleSignInProps {
  type: "login" | "signup";
}

const GoogleSignIn = ({ type }: GoogleSignInProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showSuccess, showError } = useToast();
  const googleHiddenButtonRef = useRef<HTMLDivElement>(null);

  const { queryFn: SsoFn, loading: googleLoading } = useRequest(
    apiService.sso,
    "sso"
  );

  const handleCustomButtonClick = () => {
    const actualBtn = googleHiddenButtonRef.current?.querySelector(
      'div[role="button"]'
    ) as HTMLElement;

    if (actualBtn) {
      actualBtn.click();
    } else {
      showError("Google Login is initializing, please try again.");
    }
  };

  const handleSuccess = (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return;

    SsoFn(
      { id_token: credentialResponse.credential, provider: "google" },
      {
        onSuccess: (data, message) => {
          const loginData = data as LoginResponseData;

          if (loginData.two_fa_required) {
            navigate("/auth/login/2fa", {
              state: {
                challengeToken: loginData.challenge_token,
                twoFaMethod: loginData.two_fa_method,
              },
            });
            return;
          }

          const { account: user, token, is_verified } = loginData;

          if (!is_verified) {
            showSuccess(message!);
            navigate("/auth/verify-email", { state: { email: user.email } });
            return;
          }

          showSuccess(message!);
          dispatch(clearBusinessData());
          dispatch(setAuthUser({ user, token, is_verified }));
          navigate("/");
        },
        onError: (_, __, rawError) => {
          const actualMessage = getErrorMessage(rawError);
          showError(actualMessage);
        },
      }
    );
  };

  return (
    <div className="flex items-center justify-center border-t border-[#EEEEF4] rounded relative mt-6">
      <button
        type="button"
        onClick={handleCustomButtonClick}
        disabled={googleLoading}
        className="flex items-center justify-center gap-2 py-6 cursor-pointer w-full disabled:opacity-50"
        aria-label={type === "login" ? "Log in with Google" : "Sign up with Google"}
        aria-disabled={googleLoading}
        aria-live="polite"
      >
        <span className="text-base font-semibold text-[#363146]">
          {type === "login" ? "Log in with Google" : "Sign up with Google"}
        </span>
        <img src="/assets/google.svg" alt="google icon" />
      </button>
      <div
        ref={googleHiddenButtonRef}
        className="absolute inset-0 opacity-0 pointer-events-none z-[-1]"
      >
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => showError("Google Login Failed")}
          useOneTap
        />
      </div>
    </div>
  );
};

export default GoogleSignIn;
