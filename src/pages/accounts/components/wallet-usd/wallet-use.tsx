import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { isWalletPending, walletService } from "@/api/services/wallet.service";
import {
  IN_APP_KYB_ACTIONS,
  markTermsVisited,
  setPendingVerification,
} from "./pending-wallet-currency";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import { classifyWalletActionError } from "@/utils/lib/error-utils";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import StartStep from "./start-step";
import TermsStep from "./terms-step";
import VerifyStep from "./verify-step";
import SubmittedStep from "./submitted-step";
import KybNextAction from "./kyb-next-action";
import type { WalletVerificationData } from "@/utils/lib/types/wallet.types";

type Step = "start" | "terms" | "verify" | "kyb" | "submitted";

interface WalletUSDProps {
  onCreated?: () => void;
  currency: "USD" | "GBP" | "EUR";
}

const WalletUSD = ({ onCreated, currency }: WalletUSDProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;
  const [step, setStep] = useState<Step>("start");
  const [retryAfter, setRetryAfter] = useState<number | null>(null);
  const [verification, setVerification] = useState<WalletVerificationData | null>(null);

  const { queryFn: createWalletFn, loading: submitting } = useRequest(
    walletService.createWallet,
    businessId,
  );

  // 429 cooldown countdown — ticks retryAfter down to 0 then clears it.
  useEffect(() => {
    if (retryAfter === null) return;
    const timer = setTimeout(() => {
      setRetryAfter((s) => (s !== null && s > 1 ? s - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [retryAfter]);

  const handleVerify = () => {
    createWalletFn(
      { currency },
      {
        onSuccess: (data) => {
          if (isWalletPending(data) && IN_APP_KYB_ACTIONS.includes(data.verification.action.type)) {
            setVerification(data.verification);
            setStep("kyb");
            return;
          }
          if (isWalletPending(data)) {
            const { terms_url, verification_url } = data.verification.action;
            console.log("[wallet-verification] createWallet pending action =", {
              terms_url,
              verification_url,
            });
            const nextUrl = terms_url ?? verification_url;
            if (nextUrl) {
              // Cache verification_url when both come back together so it
              // can be opened directly after terms_url completes, without
              // relying on `continue` to hand it back a second time.
              setPendingVerification(
                currency,
                terms_url ? verification_url : null,
              );
              if (terms_url) markTermsVisited(currency);
              window.location.href = nextUrl;
              return;
            }
            // Pending with no hosted URL — provisioning/review is already
            // underway server-side, nothing left for the user to do. Fall
            // through to the same "submitted" state as a completed create so
            // the Verify button doesn't sit enabled for a duplicate submit.
          }
          onCreated?.();
          setStep("submitted");
        },
        onError: (_, __, rawError) => {
          const { message, alreadyExists, retryAfterSeconds } =
            classifyWalletActionError(rawError);
          showError(message);
          // 409: the wallet already exists — nothing more to verify here,
          // just report success upward so the wallet list refreshes.
          if (alreadyExists) onCreated?.();
          if (retryAfterSeconds) setRetryAfter(retryAfterSeconds);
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
        retryAfter={retryAfter}
        onBack={() => setStep("terms")}
        onVerify={handleVerify}
        onClose={closeModal}
      />
    );
  }

  if (step === "kyb" && verification) {
    return (
      <KybNextAction
        currency={currency}
        verification={verification}
        onFinished={() => {
          onCreated?.();
          setStep("submitted");
        }}
        onClose={closeModal}
      />
    );
  }

  return <SubmittedStep currency={currency} onDone={closeModal} />;
};

export default WalletUSD;
