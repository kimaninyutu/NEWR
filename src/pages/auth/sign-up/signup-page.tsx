import AuthLayout from "@/components/layout/auth-layout";
import GoogleSignIn from "@/pages/auth/login/google-sign-in";
import SignupForm from "./signup-form";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import {
  signUpFormSchema,
  type SignUpFormValues,
} from "@/utils/lib/form-validation/auth-validation";
import { zodResolver } from "@hookform/resolvers/zod";
import useRequest from "@/api/hooks/useRequest";
import { apiService } from "@/utils/lib/api";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { useToast } from "@/utils/hooks/useToast";

const SignUpPage = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const { queryFn: registerFn, loading } = useRequest(
    apiService.signup,
    "signup",
  );

  const methods = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFormSchema),
    mode: "onChange",
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
  });

  const {
    handleSubmit,
    formState: { isValid },
  } = methods;

  const onSubmit = async (values: SignUpFormValues) => {
    const payload = {
      full_name: `${values.first_name} ${values.last_name}`,
      email: values.email,
      password: values.password,
      password_confirmation: values.password_confirmation,
    };

    registerFn(payload, {
      onSuccess: (_, message) => {
        showSuccess(message);
        navigate("/auth/verify-email", {
          state: { email: values.email },
        });
      },
      onError: (_, __, rawError) => {
        const actualMessage = getErrorMessage(rawError);
        showError(actualMessage);
      },
    });
  };

  return (
    <div className="">
      <AuthLayout
        type="signup"
        title="Sign Up"
        message="Enter your personal data to create your account"
        hrefMessage="Already have an account?"
        hrefName="Log in"
        hrefUrl="/auth/login"
      >
        <FormProvider {...methods}>
          <SignupForm
            onSubmit={handleSubmit(onSubmit)}
            isFormValid={isValid}
            isLoading={loading}
          />
        </FormProvider>
        <GoogleSignIn type="signup" />
      </AuthLayout>
    </div>
  );
};

export default SignUpPage;
