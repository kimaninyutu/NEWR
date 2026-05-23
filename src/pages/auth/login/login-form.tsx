import Button from "@/components/shared/form/button";
import Checkbox from "@/components/shared/form/checkbox";
import Input from "@/components/shared/form/input";
import { Link } from "react-router";

const LoginForm = () => {
  return (
    <div className="space-y-6 mb-8">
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

      <div className="flex items-center justify-between">
        <Checkbox
          checked={true}
          onChange={() => {}}
          label="Keep me signed in"
        />
        <Link to="/auth/forgot-password">
          <p className="body-md font-semibold text-[#363146]">
            Forgot password?
          </p>
        </Link>
      </div>

      <div className="mt-8">
        <Button className="w-full" disabled>
          Log in
        </Button>
      </div>
    </div>
  );
};

export default LoginForm;
