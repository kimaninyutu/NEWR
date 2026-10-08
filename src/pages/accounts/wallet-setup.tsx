import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useModal } from "@/utils/hooks/useModal";
import { walletService } from "@/api/services/wallet.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import VerificationStatusModal from "./components/wallet-usd/verification-status-modal";
import { getPendingCurrency } from "./components/wallet-usd/pending-wallet-currency";

// This route only exists as the hosted-verification redirect target (Bridge
// sends the user back here). It never renders its own page — it hands off
// to a popup over /accounts, matching the popup pattern used elsewhere for
// wallet flows (see VerificationStatusModal, VerificationInProgressModal).
const WalletSetup = () => {
  useDocumentTitle("Rolla Business - Wallet Verification");
  const navigate = useNavigate();
  const { openModal } = useModal();
  const businessId = useSelector(selectBusinessId) as string;

  useEffect(() => {
    const signedAgreementId = new URLSearchParams(window.location.search).get("signed_agreement_id");

    // The terms page redirected inside the terms iframe: hand the id to the wallet flow in the parent.
    if (signedAgreementId && window.self !== window.top) {
      window.parent.postMessage({ signedAgreementId }, window.location.origin);
      return;
    }

    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    const pending = getPendingCurrency();
    navigate("/accounts", { replace: true });
    if (!pending) return;

    const openStatus = () =>
      openModal(
        <VerificationStatusModal currency={pending} autoResume />,
        { closeOnBackdropClick: false },
      );
    if (signedAgreementId) {
      walletService
        .acceptWalletTerms({ signed_agreement_id: signedAgreementId, currency: pending }, businessId)
        .catch((error) => console.error("[wallet-verification] terms acceptance failed", error))
        .finally(openStatus);
    } else {
      openStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
};

export default WalletSetup;
