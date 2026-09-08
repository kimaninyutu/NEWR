import { useState } from "react";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import OtpInput from "@/components/shared/otp-input";
import { useModal } from "@/utils/hooks/useModal";

interface ProcessOtpModalProps {
  onVerified: () => void;
}

const DIGIT_COUNT = 6;

export const ProcessOtpModal = ({ onVerified }: ProcessOtpModalProps) => {
  const { closeModal } = useModal();
  const [digits, setDigits] = useState<string[]>(Array(DIGIT_COUNT).fill(""));
  const [touched, setTouched] = useState(false);

  const code = digits.join("");
  const incomplete = code.length !== DIGIT_COUNT;

  const submit = () => {
    setTouched(true);
    if (incomplete) return;
    closeModal();
    onVerified();
  };

  return (
    <section className="w-[calc(100vw-32px)] max-w-[402px] rounded-sm bg-white p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="body-lg-semibold text-[#1D1A27]">Transaction OTP</h2>
        <button type="button" aria-label="Close" onClick={closeModal}>
          <CloseIcon />
        </button>
      </div>

      <p className="mt-4 body-sm text-[#363146]">
        Please enter the OTP code sent to your email to verify and complete this
        transaction. The code is valid for a short time.
      </p>

      <div className="mt-8 space-y-3">
        <label className="block body-xs-semibold text-[#1D1A27]">
          Enter 6-digit code
        </label>
        <OtpInput
          digits={digits}
          onChange={setDigits}
          digitCount={DIGIT_COUNT}
          hasError={touched && incomplete}
        />
        {touched && incomplete && (
          <p className="body-xs text-[#F04C4C]">
            Verification code is required
          </p>
        )}
      </div>

      <p className="mt-6 text-center body-sm text-[#363146]">
        Didn&rsquo;t receive the code?{" "}
        <button type="button" className="body-sm-semibold text-[#3C329D]">
          Resend code
        </button>
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button color="WHITE" size="SMALL" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL" className="flex-1" onClick={submit}>
          Process Pay Run
        </Button>
      </div>
    </section>
  );
};
