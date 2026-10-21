import { useState } from "react";
import { useSelector } from "react-redux";
import { useModal } from "@/utils/hooks/useModal";
import { walletService } from "@/api/services/wallet.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { getErrorMessage } from "@/utils/lib/error-utils";
import {
  getInteracChallenge,
  saveInteracChallenge,
  clearInteracChallenge,
} from "@/utils/lib/interac-challenge-storage";
import type { BusinessInteracEmailStatus } from "@/utils/lib/types/wallet.types";
import FundWalletModal from "./fund-wallet-modal";
import LinkEmailStep from "./link-email-step";
import ConfirmEmailStep from "./confirm-email-step";
import InteracOtpStep from "./interac-otp-step";
import LinkFailedStep from "./link-failed-step";
import LinkSuccessStep from "./link-success-step";

type Step = "fund" | "email" | "confirm" | "otp" | "failed" | "success";

interface AddInteracEmailModalProps {
  currency: string;
  interacEmailStatus?: BusinessInteracEmailStatus | null;
  onLinked?: () => void;
}

const AddInteracEmailModal = ({
  currency,
  interacEmailStatus,
  onLinked,
}: AddInteracEmailModalProps) => {
  const { closeModal } = useModal();
  const businessId = useSelector(selectBusinessId) as string;

  const isUnderReview =
    interacEmailStatus === "pending_verification" ||
    interacEmailStatus === "processing";

  const [step, setStep] = useState<Step>("fund");
  const [email, setEmail] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [failMessage, setFailMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestLink = async () => {
    if (isUnderReview) return;
    setSubmitting(true);
    try {
      const res = await walletService.startInteracEmailVerification(
        { email },
        businessId,
      );
      const { challenge_token } = res.data.data;
      setChallengeToken(challenge_token);
      saveInteracChallenge(businessId, {
        submittedEmail: email,
        challengeToken: challenge_token,
        challengeCreatedAt: Date.now(),
      });
      setStep("otp");
    } catch (err) {
      setFailMessage(getErrorMessage(err));
      setStep("failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Funding can open this modal directly even while an email is under review.
  if (isUnderReview) {
    return <LinkSuccessStep onDone={closeModal} />;
  }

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
          const current = getInteracChallenge(businessId);
          if (!current || current.challengeToken !== challengeToken) {
            clearInteracChallenge(businessId);
            setFailMessage(
              "This verification code has expired. Please start again.",
            );
            setStep("failed");
            return { success: false };
          }

          try {
            await walletService.confirmInteracEmailVerification(
              { challenge_token: challengeToken, code },
              businessId,
            );
            clearInteracChallenge(businessId);
            onLinked?.();
            setStep("success");
            return { success: true };
          } catch (err) {
            return { success: false, message: getErrorMessage(err) };
          }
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
