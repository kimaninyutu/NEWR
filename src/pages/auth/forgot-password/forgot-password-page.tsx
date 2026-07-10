import AuthLayout from "@/components/layout/auth-layout";
import ForgotPasswordForm from "./forgot-password-form";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import {
  forgotPasswordFormSchema,
  type ForgotPasswordFormValues,
} from "@/utils/lib/form-validation/auth-validation";
import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@/utils/lib/error-utils";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const { queryFn: forgotPasswordFn, loading } = useRequest(
    apiService.forgotPassword,
    "forgotPassword",
  );

  const methods = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  const {
    handleSubmit,
    formState: { isValid },
  } = methods;

  const onSubmit = (values: ForgotPasswordFormValues) => {
    forgotPasswordFn(values.email, {
      onSuccess: (_, message) => {
        showSuccess(message);
        navigate("/auth/verification-sent", { state: { email: values.email } });
      },
      onError: (_, __, rawError) => {
        const actualMessage = getErrorMessage(rawError);
        showError(actualMessage);
      },
    });
  };

  return (
    <AuthLayout
      type="forgot-pass"
      message="Enter your email to receive a verification link"
      title="Forgot Password"
      hrefMessage="Don’t have an account? "
      hrefName="Sign Up"
      hrefUrl="/auth/signup"
    >
      <FormProvider {...methods}>
        <ForgotPasswordForm
          onSubmit={handleSubmit(onSubmit)}
          isFormValid={isValid}
          isLoading={loading}
        />
      </FormProvider>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
