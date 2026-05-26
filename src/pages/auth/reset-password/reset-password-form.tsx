import { useFormContext, useWatch, type Control } from "react-hook-form";
import { PasswordCriteria } from "@/components/shared/form/password-criteria";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import type {
  ResetPasswordFormValues,
  SignUpFormValues,
} from "@/utils/lib/form-validation/auth-validation";

interface RestPasswordProps {
  onSubmit: (e?: React.BaseSyntheticEvent) => void;
  isFormValid: boolean;
  isLoading?: boolean;
  control?: Control<SignUpFormValues>;
}

const ResetPasswordForm = ({
  onSubmit,
  isFormValid,
  isLoading,
}: RestPasswordProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResetPasswordFormValues>();
  
  const password = useWatch({ name: "password" }) || "";
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <Input
          label="Password"
          placeholder="************************"
          {...register("password")}
          type="password"
          showPasswordToggle
          hasError={!!errors.password}
        />
        <PasswordCriteria password={password} />
      </div>
      <Input
        label="Confirm Password "
        placeholder="************************"
        {...register("password_confirmation")}
        type="password"
        showPasswordToggle
        errorMessage={errors.password_confirmation?.message}
      />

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
              <>Setting New Password..</>
            </div>
          ) : (
            "Set New Password"
          )}
        </Button>
      </div>
    </form>
  );
};

export default ResetPasswordForm;
