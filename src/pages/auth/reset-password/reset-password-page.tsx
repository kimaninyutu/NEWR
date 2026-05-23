import AuthLayout from "@/components/layout/auth-layout";
import ResetPasswordForm from "./reset-password-form";

const ResetPasswordPage = () => {
  return (
    <AuthLayout
      message="Create new password for your account"
      title="Create New Password"
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
};

export default ResetPasswordPage;
