import AuthLayout from "@/components/layout/auth-layout";
import SignupForm from "./signup-form";

const SignUpPage = () => {
  return (
    <div className="">
      <AuthLayout type="signup">
        <SignupForm />
      </AuthLayout>
    </div>
  );
};

export default SignUpPage;
