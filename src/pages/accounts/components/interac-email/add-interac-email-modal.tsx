import { useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
// No confirmed backend endpoint for this yet — fakeInteracEmailApi mirrors
// walletService's intended request/confirm shape so swapping to the real
// service later is a one-line import change. See src/data/interac-email-fake-data.ts.
import { fakeInteracEmailApi } from "@/data/interac-email-fake-data";
import { getErrorMessage } from "@/utils/lib/error-utils";
import FundWalletModal from "./fund-wallet-modal";
import LinkEmailStep from "./link-email-step";
import ConfirmEmailStep from "./confirm-email-step";
import InteracOtpStep from "./interac-otp-step";
import LinkFailedStep from "./link-failed-step";
import LinkSuccessStep from "./link-success-step";

type Step = "fund" | "email" | "confirm" | "otp" | "failed" | "success";

interface AddInteracEmailModalProps {
  currency: string;
}

const AddInteracEmailModal = ({ currency }: AddInteracEmailModalProps) => {
  const { closeModal } = useModal();
  const [step, setStep] = useState<Step>("fund");
  const [email, setEmail] = useState("");
  const [failMessage, setFailMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestLink = async () => {
    setSubmitting(true);
    try {
      await fakeInteracEmailApi.requestLink();
      setStep("otp");
    } catch (err) {
      setFailMessage(getErrorMessage(err));
      setStep("failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "fund") {
    return (
      <FundWalletModal
        currency={currency}
        onClose={closeModal}
        onContinue={(method) => {
          if (method === "interac") {
            setStep("email");
            return;
          }
          // Bank Card isn't designed yet.
          closeModal();
        }}
      />
    );
  }

  if (step === "email") {
    return (
      <LinkEmailStep
        email={email}
        onContinue={(value) => {
          setEmail(value);
          setStep("confirm");
        }}
        onClose={closeModal}
      />
    );
  }

  if (step === "confirm") {
    return (
      <ConfirmEmailStep
        email={email}
        submitting={submitting}
        onBack={() => setStep("email")}
        onConfirm={handleRequestLink}
      />
    );
  }

  if (step === "otp") {
    return (
      <InteracOtpStep
        email={email}
        onClose={closeModal}
        onSubmit={async (code) => {
          try {
            await fakeInteracEmailApi.confirmLink(code);
            setStep("success");
            return { success: true };
          } catch (err) {
            return { success: false, message: getErrorMessage(err) };
          }
        }}
        onResend={async () => {
          await fakeInteracEmailApi.resendOtp();
        }}
      />
    );
  }

  if (step === "failed") {
    return (
      <LinkFailedStep
        message={failMessage}
        onCancel={closeModal}
        onTryAgain={() => setStep("email")}
      />
    );
  }

  return <LinkSuccessStep onDone={closeModal} />;
};

export default AddInteracEmailModal;
