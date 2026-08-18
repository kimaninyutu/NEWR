import { useState } from "react";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { isWalletPending, walletService } from "@/api/services/wallet.service";
import { PENDING_WALLET_CURRENCY_KEY } from "@/pages/accounts/wallet-setup";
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
  currency: "USD" | "GBP" | "EUR";
}

const WalletUSD = ({ onCreated, currency }: WalletUSDProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;
  const [step, setStep] = useState<Step>("start");

  const { queryFn: createWalletFn, loading: submitting } = useRequest(
    walletService.createWallet,
    businessId,
  );

  const handleVerify = () => {
    createWalletFn(
      { currency },
      {
        onSuccess: (data) => {
          if (isWalletPending(data)) {
            const { terms_url, verification_url } = data.verification.action;
            const nextUrl = terms_url ?? verification_url;
            if (nextUrl) {
              sessionStorage.setItem(PENDING_WALLET_CURRENCY_KEY, currency);
              window.location.href = nextUrl;
            }
            return;
          }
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
      <StartStep
        currency={currency}
        onCancel={closeModal}
        onContinue={() => setStep("terms")}
      />
    );
  }

  if (step === "terms") {
    return (
      <TermsStep
        currency={currency}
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

  return <SubmittedStep currency={currency} onDone={closeModal} />;
};

export default WalletUSD;
