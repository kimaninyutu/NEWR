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
        Add the email used for your Interac e-Transfers.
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
        To activate your CAD wallet for deposits and withdrawals, you need to
        add an email you want to use for Interac e-Transfer
      </p>
      <p className="text-sm text-(--color-text-caption) my-3">
        This allows us to securely receive transfer deposits you send.
      </p>

      <p className="text-sm  text-[#F04C4C] border border-[#F04C4C] p-1">
        Please note that the email address must belong to the business and must
        never have been previously registered for Interac e-Transfer, either
        directly or through RollaPay.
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
