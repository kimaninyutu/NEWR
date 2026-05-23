import AuthLayout from "@/components/layout/auth-layout";
import LoginForm from "./login-form";

const LoginPage = () => {
  return (
    <div className="">
      <AuthLayout
        type="login"
        title="Log In"
        message="Welcome back, enter your details to login"
        hrefMessage="Don’t have an account?"
        hrefName="Sign in"
        hrefUrl="/auth/signup"
      >
        <LoginForm />
      </AuthLayout>
    </div>
  );
};

export default LoginPage;
