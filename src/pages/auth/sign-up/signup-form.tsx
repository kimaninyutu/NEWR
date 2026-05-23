import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";

const SignupForm = () => {
  return (
    <div className="mb-8 space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First Name"
          name="First Name"
          placeholder="John"
          type="text"
        />
        <Input
          label="Last Name"
          name="Last Name"
          placeholder="Doe"
          type="text"
        />
      </div>
      <Input
        label="Email"
        name="Email"
        placeholder="Enter your email address"
        type="email"
      />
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
          Sign Up
        </Button>
      </div>
    </div>
  );
};

export default SignupForm;
