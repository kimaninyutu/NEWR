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
    <div className="auth-background">
      <img
        src="/assets/Loader.svg"
        alt="loader"
        className="animate-spin mb-4"
        style={{ filter: "invert(1)" }}
      />
    </div>
  );
};

export default VerifyEmailPage;
