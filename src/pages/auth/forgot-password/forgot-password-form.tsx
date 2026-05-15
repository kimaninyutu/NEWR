import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";

const ForgotPasswordForm = () => {
  return (
    <div className="space-y-6 mb-8">
      <Input
        label="Email"
        name="Email"
        placeholder="Enter your email address"
        type="email"
      />

      <div className="mt-8">
        <Button className="w-full" disabled>
          Send Verification Link
        </Button>
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
