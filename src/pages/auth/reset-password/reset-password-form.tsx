import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";

const ResetPasswordForm = () => {
  return (
    <div className="space-y-6">
      <Input
        label="Password"
        name="Password"
        placeholder="************************"
        type="password"
        showPasswordToggle
        helperText="Min 8 Characters. 1 Upper Case, number and special character"
        helperTextClassName="text-[#514A68]"
      />
      <Input
        label="Confirm Password "
        name="Confirm Password "
        placeholder="************************"
        type="password"
        showPasswordToggle
      />

      <div className="mt-8">
        <Button className="w-full" disabled>
          Set New Password
        </Button>
      </div>
    </div>
  );
};

export default ResetPasswordForm;
