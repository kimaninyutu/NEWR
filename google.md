import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import useRequest from "@/api/hooks/useRequest";
import { googleAuth } from "@/api/services/auth.service";
import Button from "@/components/ui/shared/form/button";
import { useToast } from "@/components/ui/shared/toast/useToast";
import type { User } from "@/utils/constants/types/auth-types";
import { setAuthUser } from "@/utils/store/auth-store/authSlice";

export default function GooglSignIn() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const googleHiddenButtonRef = useRef<HTMLDivElement>(null);

  const { queryFn: googleFn, loading } = useRequest(googleAuth, "google-login");

  const handleCustomButtonClick = () => {
    const actualBtn = googleHiddenButtonRef.current?.querySelector(
      'div[role="button"]',
    ) as HTMLElement;

    if (actualBtn) {
      actualBtn.click();
    } else {
      showToast("Google Login is initializing, please try again.", "warning");
    }
  };

  const handleSuccess = (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return;

    googleFn(
      { token: credentialResponse.credential },
      {
        onSuccess: (data, message) => {
          const { user, access_token, expire_at } = data as {
            user: User;
            access_token: string;
            expire_at: string;
          };

          showToast(`${message}`, "success");
          dispatch(setAuthUser({ user, access_token, expire_at }));
          navigate("/");
        },
        onError: (error) => {
          showToast(`${error}`, "error");
        },
      },
    );
  };

  return (
    <div className="relative w-full">
      <Button
        variant="PRIMARY"
        color="GOOGLE"
        className="w-full cursor-pointer font-nunito text-sm sm:text-base"
        onClick={handleCustomButtonClick}
        disabled={loading}
      >
        <img
          src="/icons/icons_google.svg"
          alt="google icon"
          className="inline-block mr-2 md:mr-5"
        />
        Continue with Google
      </Button>

      <div
        ref={googleHiddenButtonRef}
        className="absolute inset-0 opacity-0 pointer-events-none z-[-1]"
      >
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => showToast("Google Login Failed", "error")}
          useOneTap
        />
      </div>
    </div>
  );
}


