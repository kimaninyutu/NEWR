import AuthLayout from "@/components/layout/auth-layout";
import LoginForm from "./login-form";

const LoginPage = () => {
  return (
    <div className="">
      <AuthLayout type="login">
        <LoginForm />
      </AuthLayout>
    </div>
  );
};

export default LoginPage;
