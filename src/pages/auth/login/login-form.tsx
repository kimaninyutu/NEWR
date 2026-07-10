import { Link } from "react-router";
import Button from "@/components/shared/form/button";
import Checkbox from "@/components/shared/form/checkbox";
import Input from "@/components/shared/form/input";
import { useFormContext } from "react-hook-form";
import type { SignInFormValues } from "@/utils/lib/form-validation/auth-validation";
import { useState } from "react";

interface SigninFormProps {
  onSubmit: (e?: React.BaseSyntheticEvent) => void;
  isFormValid: boolean;
  isLoading: boolean;
}

const LoginForm = ({ onSubmit, isFormValid, isLoading }: SigninFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<SignInFormValues>();
  
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  return (
    <form onSubmit={onSubmit} className="space-y-6 mb-8">
      <Input
        label="Email"
        {...register("email")}
        errorMessage={errors.email?.message}
        placeholder="Enter your email address"
        type="email"
      />
      <Input
        label="Password"
        {...register("password")}
        errorMessage={errors.password?.message}
        placeholder="************************"
        type="password"
        showPasswordToggle
        helperTextClassName="text-[#514A68]"
      />

      <div className="flex items-center justify-between">
        <Checkbox
          checked={keepSignedIn}
          onChange={() => setKeepSignedIn(!keepSignedIn)}
          label="Keep me signed in"
        />
        <Link to="/auth/forgot-password">
          <p className="text-[12px] md:text-[16px] font-semibold text-[#363146]">
            Forgot Password?
          </p>
        </Link>
      </div>

      <div className="mt-8">
        <Button
          className="w-full"
          type="submit"
          disabled={!isFormValid || isLoading}
        >
          {isLoading ? (
            <div className="flex items-center gap-4">
              <svg
                className="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <>Logging in..</>
            </div>
          ) : (
            "Log in"
          )}
        </Button>
      </div>
    </form>
  );
};

export default LoginForm;
