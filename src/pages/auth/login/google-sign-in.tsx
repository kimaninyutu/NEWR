import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import { useToast } from "@/utils/hooks/useToast";
import type { LoginResponseData } from "@/utils/lib/types/user.types";
import { setAuthUser } from "@/utils/lib/store/auth-store/authSlice";
import { clearBusinessData } from "@/utils/lib/store/business-store/businessSlice";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { getRedirect } from "@/utils/lib/auth-redirect";
import { markActivity } from "@/utils/lib/session";

interface GoogleSignInProps {
  type: "login" | "signup";
}

const GoogleSignIn = ({ type }: GoogleSignInProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { showSuccess, showError } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const [buttonWidth, setButtonWidth] = useState(0);

  // GIS only accepts a fixed pixel width (max 400), so track the container's width.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setButtonWidth(Math.min(Math.floor(entry.contentRect.width), 400));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const { queryFn: SsoFn, loading: googleLoading } = useRequest(
    apiService.sso,
    "sso"
  );

  const handleSuccess = (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return;

    SsoFn(
      { id_token: credentialResponse.credential, provider: "google" },
      {
        onSuccess: (data, message) => {
          const loginData = data as LoginResponseData;

          if (loginData.two_fa_required) {
            navigate(`/auth/login/2fa${location.search}`, {
              state: {
                challengeToken: loginData.challenge_token,
                twoFaMethod: loginData.two_fa_method,
              },
            });
            return;
          }

          const {
            account: user,
            token,
            is_verified,
            refresh_token,
            idle_timeout_seconds,
          } = loginData;

          if (!is_verified) {
            showSuccess(message!);
            navigate("/auth/verify-email", { state: { email: user.email } });
            return;
          }

          showSuccess(message!);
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
        onError: (_, __, rawError) => {
          const actualMessage = getErrorMessage(rawError);
          showError(actualMessage);
        },
      }
    );
  };

  return (
    <div className="border-t border-[#EEEEF4] mt-6 py-6">
      <div
        ref={containerRef}
        className={`flex justify-center w-full ${googleLoading ? "opacity-50 pointer-events-none" : ""}`}
        aria-busy={googleLoading}
      >
        {buttonWidth > 0 && (
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => showError("Google Login Failed")}
            theme="outline"
            size="large"
            shape="rectangular"
            text="continue_with"
            context={type === "login" ? "signin" : "signup"}
            width={buttonWidth}
            useOneTap
          />
        )}
      </div>
    </div>
  );
};

export default GoogleSignIn;
