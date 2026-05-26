import { useEffect, useState } from "react";
import { Navigate, useParams, useNavigate } from "react-router";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthLayout from "@/components/layout/auth-layout";
import ResetPasswordForm from "./reset-password-form";
import { apiService } from "@/utils/lib/api";
import {
  resetPasswordFormSchema,
  type ResetPasswordFormValues,
} from "@/utils/lib/form-validation/auth-validation";
import useRequest from "@/api/hooks/useRequest";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [isTokenVerified, setIsTokenVerified] = useState(false);
  const { showSuccess, showError } = useToast();

  const { token } = useParams<{ token: string }>();

  const { queryFn: verifyTokenFn, loading: verifyLoading } = useRequest(
    apiService.verifyResetToken,
    "verifyResetToken",
  );

  const { queryFn: resetPasswordFn, loading: resetLoading } = useRequest(
    apiService.resetPassword,
    "resetPassword",
  );

  const methods = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    mode: "onChange",
    defaultValues: {
      password: "",
      password_confirmation: "",
    },
  });

  const {
    handleSubmit,
    formState: { isValid },
  } = methods;

  useEffect(() => {
    if (!token) return;

    verifyTokenFn(token, {
      onSuccess: (_, message) => {
        setIsTokenVerified(true);
        showSuccess(message);
      },
      onError: () => {
        navigate("/auth/verification-failed");
      },
    });
  }, [token, verifyTokenFn, navigate, showSuccess]);

  if (!token) {
    return <Navigate to="/auth/forgot-password" />;
  }

  if (verifyLoading || !isTokenVerified) {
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
  }

  const onSubmit = (values: ResetPasswordFormValues) => {
    const payload = {
      ...values,
      token: token || "",
    };
    resetPasswordFn(payload, {
      onSuccess: (_, message) => {
        showSuccess(message);
        navigate("/auth/login");
      },
      onError: (_, __, rawError) => {
        const actualMessage = getErrorMessage(rawError);
        showError(actualMessage);
      },
    });
  };

  return (
    <AuthLayout
      message="Create new password for your account"
      title="Create New Password"
    >
      <FormProvider {...methods}>
        <ResetPasswordForm
          onSubmit={handleSubmit(onSubmit)}
          isFormValid={isValid}
          isLoading={resetLoading}
        />
      </FormProvider>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
