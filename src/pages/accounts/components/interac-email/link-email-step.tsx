import { useState } from "react";
import Input from "@/components/shared/form/input";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";

interface LinkEmailStepProps {
  email: string;
  onContinue: (email: string) => void;
  onClose: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LinkEmailStep = ({ email, onContinue, onClose }: LinkEmailStepProps) => {
  const [value, setValue] = useState(email);
  const [error, setError] = useState("");

  const handleContinue = () => {
    if (!value.trim() || !EMAIL_PATTERN.test(value)) {
      setError("Enter a valid email address");
      return;
    }
    onContinue(value.trim());
  };

  return (
    <div className="bg-white rounded w-[380px] p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="h6 text-(--color-text-heading)">
          Link Your Interac Email
        </h2>
        <button onClick={onClose} className="p-1 -mr-1 mt-0.5 cursor-pointer">
          <CloseIcon />
        </button>
      </div>
      <p className="body-xs text-(--color-text-caption) mb-6">
        Add a business email that is not registered for Interac e-Transfer.
      </p>

      <Input
        name="interac_email"
        label="Interac Email"
        type="email"
        placeholder="Please enter your email"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError("");
        }}
        errorMessage={error}
      />

      <p className="text-sm text-(--color-text-caption) mt-6">
        We&rsquo;ll send a six-digit confirmation code to this email. Enter the
        code to confirm that you have access to it.
      </p>
      <p className="text-sm text-(--color-text-caption) my-3">
        Once approved, you can use this email to receive Interac e-Transfer
        deposits in your CAD wallet.
      </p>

      <p className="text-sm  text-[#F04C4C] border border-[#F04C4C] p-1">
        Before continuing, make sure this email belongs to your business and is
        not tied to an existing Interac e-Transfer account. It must also not
        have been used on another RollaPay account.
      </p>

      <div className="flex gap-3 pt-6">
        <Button color="WHITE" className="flex-1" onClick={onClose}>
          Back
        </Button>
        <Button className="flex-1" onClick={handleContinue}>
          Continue
        </Button>
      </div>
    </div>
  );
};

export default LinkEmailStep;
