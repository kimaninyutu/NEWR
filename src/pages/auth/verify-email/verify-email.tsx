import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router";

const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const { token } = useParams();

  const { queryFn: verifyToken } = useRequest(apiService.verifyEmail, "verify");

  const hasFetched = useRef(false);

  useEffect(() => {
    if (!token) {
      navigate("/auth/verification-failed");
      return;
    }

    if (hasFetched.current) return;
    hasFetched.current = true;

    verifyToken(token, {
      onSuccess: () => {
        navigate("/auth/verification-success");
      },
      onError: () => {
        navigate("/auth/verification-failed");
      },
    });
  }, [token, navigate, verifyToken]);

  return (
    <div className="auth-background flex items-center justify-center min-h-screen">
      <div className="flex items-center gap-4">
        <svg
          className="animate-spin h-10 w-10 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <p className="text-white font-medium">Verifying link...</p>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
