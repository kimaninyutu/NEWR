import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { walletService } from "@/api/services/wallet.service";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { getConfig } from "@/utils/lib/config";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type { WalletVerificationData } from "@/utils/lib/types/wallet.types";
import CompleteProfileStep from "./complete-profile-step";
import ProviderTermsStep from "./provider-terms-step";
import { IN_APP_KYB_ACTIONS, setPendingVerification, type Currency } from "./pending-wallet-currency";
import { LoadingState } from "@/components/shared/rolla-loader";

interface KybNextActionProps {
  currency: Currency;
  verification: WalletVerificationData;
  /** Nothing left for the business to do here (waiting on review, approved, or support). */
  onFinished: (verification: WalletVerificationData) => void;
  onClose: () => void;
}

const Spinner = ({ text }: { text: string }) => (
  <LoadingState
    message={text}
    className="w-[420px] rounded bg-white px-6 py-10"
  />
);

const KybNextAction = ({ currency, verification: initial, onFinished, onClose }: KybNextActionProps) => {
  const businessId = useSelector(selectBusinessId) as string;
  const { showError } = useToast();
  const [verification, setVerification] = useState(initial);
  const [busy, setBusy] = useState(false);
  // Remounts the top-up form when the provider comes back with a new set of fields.
  const [round, setRound] = useState(0);
  const requestedTermsLink = useRef(false);
  const action = verification.action;
  const redirectToTerms = getConfig().partnerTermsMode === "redirect";

  const run = useCallback(async (request: () => Promise<{ data: { data: WalletVerificationData } }>) => {
    setBusy(true);
    try {
      setVerification((await request()).data.data);
      setRound((value) => value + 1);
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }, [showError]);

  const refresh = useCallback(
    () => run(() => walletService.continueWalletVerification({ currency }, businessId)),
    [run, currency, businessId],
  );

  useEffect(() => {
    if (action.type === "open_hosted_verification" && action.verification_url) {
      setPendingVerification(currency);
      window.location.href = action.verification_url;
      return;
    }
    // /wallets/setup records the signed agreement when the partner sends the business back.
    if (action.type === "accept_terms" && action.terms_url && redirectToTerms) {
      setPendingVerification(currency);
      window.location.href = action.terms_url;
      return;
    }
    // A status read carries no link; ask once for a fresh terms link.
    if (action.type === "accept_terms" && !action.terms_url && !requestedTermsLink.current) {
      requestedTermsLink.current = true;
      refresh();
      return;
    }
    if (!IN_APP_KYB_ACTIONS.includes(action.type)) onFinished(verification);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verification]);

  if (action.type === "complete_profile") {
    return <CompleteProfileStep key={round} requiredFields={action.required_fields} onSaved={refresh} onClose={onClose} />;
  }

  if (action.type === "accept_terms" && action.terms_url && !redirectToTerms) {
    return (
      <ProviderTermsStep
        termsUrl={action.terms_url}
        submitting={busy}
        onAccepted={(signedAgreementId) =>
          run(() => walletService.acceptWalletTerms({ signed_agreement_id: signedAgreementId, currency }, businessId))
        }
        onClose={onClose}
      />
    );
  }

  return (
    <Spinner
      text={action.type === "accept_terms" && redirectToTerms
        ? "Taking you to our banking partner's terms…"
        : `Preparing your ${currency} wallet verification…`}
    />
  );
};

export default KybNextAction;
