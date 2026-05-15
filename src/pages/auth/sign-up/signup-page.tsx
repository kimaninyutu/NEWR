import AuthLayout from "@/components/layout/auth-layout";
import SignupForm from "./signup-form";

const SignUpPage = () => {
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
        <SignupForm />
      </AuthLayout>
    </div>
  );
};

export default SignUpPage;
