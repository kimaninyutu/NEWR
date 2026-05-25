import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import type { SignUpFormValues } from "@/utils/lib/form-validation/auth-validation";
import { useFormContext } from "react-hook-form";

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
      <Input
        label="Password"
        {...register("password")}
        placeholder="************************"
        type="password"
        showPasswordToggle
        helperText="Min 8 Characters. 1 Upper Case, number and special character"
        helperTextClassName="text-[#514A68]"
        errorMessage={errors.password?.message}
      />
      <Input
        label="Confirm Password "
        {...register("password_confirmation")}
        placeholder="************************"
        type="password"
        showPasswordToggle
        errorMessage={errors.password_confirmation?.message}
      />

      <div className="mt-8">
        <Button type="submit" className="w-full" disabled={isLoading || !isFormValid}>
          {isLoading ? "Signing up..." : "Sign Up"}
        </Button>
      </div>
    </form>
  );
};

export default SignupForm;
