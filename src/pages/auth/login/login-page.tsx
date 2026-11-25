import AuthLayout from "@/components/layout/auth-layout";
import GoogleSignIn from "@/pages/auth/login/google-sign-in";
import LoginForm from "./login-form";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { useToast } from "@/utils/hooks/useToast";
import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import {
  signInFormSchema,
  type SignInFormValues,
} from "@/utils/lib/form-validation/auth-validation";
import { zodResolver } from "@hookform/resolvers/zod";
import type { LoginResponseData } from "@/utils/lib/types/user.types";
import { setAuthUser } from "@/utils/lib/store/auth-store/authSlice";
import { clearBusinessData } from "@/utils/lib/store/business-store/businessSlice";
import {
  getErrorMessage,
  handleServerValidationError,
} from "@/utils/lib/error-utils";
import { getRedirect } from "@/utils/lib/auth-redirect";
import { markActivity } from "@/utils/lib/session";

const LoginPage = () => {
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { queryFn: LoginFn, loading } = useRequest(apiService.login, "login");

  const methods = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {
    handleSubmit,
    formState: { isValid },
  } = methods;

  const onSubmit = (values: SignInFormValues) => {
    LoginFn(values, {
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
          navigate("/auth/verify-email", { state: { email: values.email } });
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
        const handled = handleServerValidationError(rawError, methods.setError);
        const actualMessage = getErrorMessage(rawError);

        if (!handled) {
          const actualMessage = getErrorMessage(rawError);
          methods.setError("email", { type: "server", message: actualMessage });
        }
        showError(actualMessage);
      },
    });
  };

  return (
    <div className="">
      <AuthLayout
        type="login"
        title="Log In"
        message="Welcome back, enter your details to login"
        hrefMessage="Don’t have an account?"
        hrefName="Sign up"
        hrefUrl="/auth/signup"
      >
        <FormProvider {...methods}>
          <LoginForm
            onSubmit={handleSubmit(onSubmit)}
            isFormValid={isValid}
            isLoading={loading}
          />
        </FormProvider>
        <GoogleSignIn type="login" />
      </AuthLayout>
    </div>
  );
};

export default LoginPage;
