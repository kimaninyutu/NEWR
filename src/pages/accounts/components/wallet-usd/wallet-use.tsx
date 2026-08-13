import { useState } from "react";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import StartStep from "./start-step";
import TermsStep from "./terms-step";
import VerifyStep from "./verify-step";
import SubmittedStep from "./submitted-step";

type Step = "start" | "terms" | "verify" | "submitted";

interface WalletUSDProps {
  onCreated?: () => void;
}

const WalletUSD = ({ onCreated }: WalletUSDProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;
  const [step, setStep] = useState<Step>("start");

  const { queryFn: createWalletFn, loading: submitting } = useRequest(
    walletService.createWallet,
    businessId,
  );

  const handleVerify = () => {
    // TODO: Connect to the USD verification partner

    createWalletFn(
      { currency: "USD" },
      {
        onSuccess: () => {
          onCreated?.();
          setStep("submitted");
        },
        onError: (_, __, rawError) => {
          showError(getErrorMessage(rawError));
        },
      },
    );
  };

  if (step === "start") {
    return (
      <StartStep onCancel={closeModal} onContinue={() => setStep("terms")} />
    );
  }

  if (step === "terms") {
    return (
      <TermsStep
        onBack={() => setStep("start")}
        onAccept={() => setStep("verify")}
        onClose={closeModal}
      />
    );
  }

  if (step === "verify") {
    return (
      <VerifyStep
        submitting={submitting}
        onBack={() => setStep("terms")}
        onVerify={handleVerify}
        onClose={closeModal}
      />
    );
  }

  return <SubmittedStep onDone={closeModal} />;
};

export default WalletUSD;
