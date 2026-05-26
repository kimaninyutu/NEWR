import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import type { SignUpFormValues } from "@/utils/lib/form-validation/auth-validation";
import { useFormContext, useWatch } from "react-hook-form";
import { PasswordCriteria } from "@/components/shared/form/password-criteria";

interface SignupFormProps {
  onSubmit: (e?: React.BaseSyntheticEvent) => void;
  isFormValid: boolean;
  isLoading?: boolean;
  // control: Control<SignUpFormValues>;
}

const SignupForm = ({
  onSubmit,
  isFormValid,
  isLoading = false,
}: SignupFormProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<SignUpFormValues>();

  const password = useWatch({ name: "password" }) || "";

  return (
    <form onSubmit={onSubmit} className="mb-8 space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First Name"
          {...register("first_name")}
          placeholder="John"
          type="text"
          errorMessage={errors.first_name?.message}
        />
        <Input
          label="Last Name"
          {...register("last_name")}
          placeholder="Doe"
          type="text"
          errorMessage={errors.last_name?.message}
        />
      </div>
      <Input
        label="Email"
        {...register("email")}
        placeholder="Enter your email address"
        type="email"
        errorMessage={errors.email?.message}
      />
      <div>
        <Input
          label="Password"
          {...register("password")}
          placeholder="************************"
          type="password"
          showPasswordToggle
          hasError={!!errors.password}
        />
        <PasswordCriteria password={password} />
      </div>
      <Input
        label="Confirm Password "
        {...register("password_confirmation")}
        placeholder="************************"
        type="password"
        showPasswordToggle
        errorMessage={errors.password_confirmation?.message}
      />

      <div className="mt-8">
        <Button
          type="submit"
          className="w-full"
          disabled={isLoading || !isFormValid}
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
              <>Signing up..</>
            </div>
          ) : (
            "Sign Up"
          )}
        </Button>
      </div>
    </form>
  );
};

export default SignupForm;
