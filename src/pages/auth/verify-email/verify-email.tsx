import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router";
import { LoadingState } from "@/components/shared/rolla-loader";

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
      <LoadingState
        message="Verifying link…"
        className="mx-3 rounded bg-white px-10 py-8"
      />
    </div>
  );
};

export default VerifyEmailPage;
