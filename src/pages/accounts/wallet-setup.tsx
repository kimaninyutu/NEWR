import { useEffect } from "react";
import { useNavigate } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useModal } from "@/utils/hooks/useModal";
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

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    const pending = getPendingCurrency();
    navigate("/accounts", { replace: true });
    if (pending) {
      openModal(
        <VerificationStatusModal currency={pending} autoResume />,
        { closeOnBackdropClick: false },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
};

export default WalletSetup;
