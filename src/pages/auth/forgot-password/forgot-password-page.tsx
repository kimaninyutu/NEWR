import AuthLayout from "@/components/layout/auth-layout";
import ForgotPasswordForm from "./forgot-password-form";

const ForgotPasswordPage = () => {
  return (
      <AuthLayout
        type="forgot-pass"
        message="Enter your email to receive a verification link"
        title="Forgot Password"
        hrefMessage="Don’t have an account? "
        hrefName="Sign Up"
        hrefUrl="/auth/signup"
      >
        <ForgotPasswordForm />
      </AuthLayout>
  );
};

export default ForgotPasswordPage;
