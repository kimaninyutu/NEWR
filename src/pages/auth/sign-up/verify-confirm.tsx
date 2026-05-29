import useRequest from "@/api/hooks/useRequest";
import AuthLayout from "@/components/layout/auth-layout";
import { useToast } from "@/utils/hooks/useToast";
import { apiService } from "@/utils/lib/api";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { Navigate, useLocation } from "react-router";

const VerifyConfirm = () => {
  const location = useLocation();
  const { showSuccess, showError } = useToast();
  const email = (location.state as { email: string })?.email;

  const { queryFn: resendLinkFn, loading } = useRequest(
    apiService.resendLink,
    "resend",
  );

  const handleResend = () => {
    resendLinkFn(email, {
      onSuccess: (_, message) => {
        showSuccess(message);
      }, 
      onError: (_, __, rawError) => {
        const actualMessage = getErrorMessage(rawError);
        showError(actualMessage);
      },
    });
  };

 if(!email) {
  return <Navigate to="/auth/login" replace />
 }

  return (
    <AuthLayout
      title="Check your email"
      message="We've sent a verification link to your email address. Please check your inbox to activate your account."
    >
      <div className="flex justify-center my-8">
        <div className="relative flex items-center justify-center w-80 h-80">
          <div className="absolute w-full h-full rounded-full shadow-lg opacity-60"></div>
          <div className="absolute w-70 h-70 rounded-full shadow-lg opacity-80"></div>
          <div className="absolute w-60 h-60 rounded-full shadow-lg"></div>

          <div className="relative w-40 h-40 bg-[#69F0AE] rounded-full flex items-center justify-center shadow-sm z-10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-20 w-20 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="w-full">
        <div className="flex items-center justify-center gap-2">
          <p className="body-md-medium text-(--color-text-body)">
            Didn’t get an email?{" "}
          </p>
          <button
            className="body-md-semibold text-(--color-text-active)"
            onClick={handleResend}
            disabled={loading}
          >
            {loading ? "Resending..." : "Resend Link"}
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerifyConfirm;
