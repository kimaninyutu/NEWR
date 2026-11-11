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
import { LoadingState } from "@/components/shared/rolla-loader";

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
  }, [token, verifyTokenFn, navigate]);

  if (!token) {
    return <Navigate to="/auth/forgot-password" />;
  }

  if (verifyLoading || !isTokenVerified) {
    return (
      <div className="auth-background flex items-center justify-center min-h-screen">
        <LoadingState
          message="Verifying link…"
          className="mx-3 rounded bg-white px-10 py-8"
        />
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
