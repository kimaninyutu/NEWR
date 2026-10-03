import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useModal } from "@/utils/hooks/useModal";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import type { CurrencyVerification, WalletVerificationData } from "@/utils/lib/types/wallet.types";
import KybNextAction from "./kyb-next-action";
import {
  IN_APP_KYB_ACTIONS,
  clearPendingVerification,
  hasVisitedTerms,
  markTermsVisited,
  setPendingVerification,
  takePendingVerificationUrl,
} from "./pending-wallet-currency";
import VerificationInProgressModal from "./verification-in-progress-modal";
import WalletApproved from "@/components/common/wallet-status/wallet-approved";
import WalletFailed from "@/components/common/wallet-status/wallet-failed";

const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 120000;

type Phase = "resuming" | "polling" | "kyb" | "resolved" | "failed";

interface VerificationStatusModalProps {
  currency: "USD" | "GBP" | "EUR";

  autoResume?: boolean;
}

const isActionableStatus = (status: string | undefined) =>
  !status || status === "not_started" || status === "action_required";

const CardHeader = ({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between px-6 pt-6 pb-4">
    <h2 className="h6 text-(--color-text-heading)">{title}</h2>
    <button
      onClick={onClose}
      className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
      <CloseIcon color="currentColor" />
    </button>
  </div>
);

const ResultIcon = ({ tone }: { tone: "success" | "failure" }) => {
  const success = tone === "success";
  return (
    <div className="flex justify-center my-4">
      <div className="relative flex items-center justify-center w-32 h-32">
        <div
          className={`absolute w-full h-full rounded-full ${success ? "bg-[#E7F6ED]/40" : "bg-[#FDE9E7]/40"}`}
        />
        <div
          className={`absolute w-24 h-24 rounded-full ${success ? "bg-[#E7F6ED]/70" : "bg-[#FDE9E7]/70"}`}
        />
        <div
          className={`relative w-16 h-16 rounded-full flex items-center justify-center z-10 ${success ? "bg-[#69F0AE]" : "bg-[#F04C4C]"}`}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor">
            {success ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M6 18L18 6M6 6l12 12"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

const VerificationStatusModal = ({
  currency,
  autoResume = false,
}: VerificationStatusModalProps) => {
  const { closeModal } = useModal();
  const businessId = useSelector(selectBusinessId) as string;
  // Lazy-initialized so the mount effect below only has to kick off async
  // work (a fetch, a `continue` call) rather than synchronously setState
  // itself into the right starting phase.
  const [phase, setPhase] = useState<Phase>(() =>
    autoResume ? "resuming" : "polling",
  );
  const [kybVerification, setKybVerification] = useState<WalletVerificationData | null>(null);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollElapsed = useRef(0);

  const { queryFn: continueVerification } = useRequest(
    walletService.continueWalletVerification,
    businessId,
  );
  const { queryFn: fetchVerification, data: verification } = useRequest(
    walletService.getWalletVerification,
    businessId,
  );

  const currencyStatus: CurrencyVerification | undefined =
    verification?.currencies[currency];

  const stopPolling = () => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  };

  useEffect(() => stopPolling, []);

  const checkStatus = () => {
    fetchVerification(undefined, {
      onSuccess: (data) => {
        const status = data.currencies[currency]?.status;
        if (status && status !== "under_review") {
          stopPolling();
          setPhase("resolved");
        }
      },
    });
  };

  // Kicks off the poll loop's async work (an immediate check, plus an
  // interval) without touching `phase` itself — callers that need the
  // "polling" transition wrap this in `startPolling` below; the mount
  // effect calls this directly since its lazy initializer already put
  // `phase` in the right starting state.
  const poll = () => {
    pollElapsed.current = 0;
    checkStatus();
    pollTimer.current = setInterval(() => {
      pollElapsed.current += POLL_INTERVAL_MS;
      if (pollElapsed.current >= POLL_TIMEOUT_MS) {
        stopPolling();
        setPhase("resolved");
        return;
      }
      checkStatus();
    }, POLL_INTERVAL_MS);
  };

  const startPolling = () => {
    setPhase("polling");
    poll();
  };

  // Fires the `continue` request itself, without touching `phase` — see
  // `poll` above for why. `handleContinueVerification` wraps this with the
  // "resuming" transition for user-triggered calls (retry buttons); the
  // mount effect's resume path calls this directly.
  const requestContinueVerification = () => {
    continueVerification(
      { currency },
      {
        onSuccess: (data) => {
          console.log("[wallet-verification] continue() action =", data.action);
          const status = data.currencies[currency]?.status;

          if (IN_APP_KYB_ACTIONS.includes(data.action.type)) {
            clearPendingVerification();
            setKybVerification(data);
            setPhase("kyb");
            return;
          }

          if (isActionableStatus(status)) {
            const { terms_url, verification_url } = data.action;
            const nextUrl = hasVisitedTerms(currency)
              ? (verification_url ?? terms_url)
              : (terms_url ?? verification_url);
            if (data.action.type === "open_hosted_verification" && nextUrl) {
              if (nextUrl === terms_url) markTermsVisited(currency);
              setPendingVerification(currency);
              window.location.href = nextUrl;
              return;
            }
          }
          clearPendingVerification();
          startPolling();
        },
        onError: () => {
          clearPendingVerification();
          setPhase("failed");
        },
      },
    );
  };

  const handleContinueVerification = () => {
    setPhase("resuming");
    requestContinueVerification();
  };

  // Only ever called from the mount effect, where `phase` is already
  // "resuming" via the lazy initializer — so this kicks off the async work
  // directly instead of going through `handleContinueVerification`'s
  // (redundant, effect-synchronous) setState.
  const resume = () => {
    const cachedVerificationUrl = takePendingVerificationUrl();
    console.log(
      "[wallet-verification] resume(): cached verification_url =",
      cachedVerificationUrl,
    );
    if (cachedVerificationUrl) {
      window.location.href = cachedVerificationUrl;
      return;
    }
    requestContinueVerification();
  };

  const handleRetry = () => {
    handleContinueVerification();
  };

  const hasAutoResumed = useRef(false);
  useEffect(() => {
    if (hasAutoResumed.current) return;
    hasAutoResumed.current = true;

    if (autoResume) {
      resume();
    } else {
      poll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "kyb" && kybVerification) {
    return (
      <KybNextAction
        currency={currency}
        verification={kybVerification}
        onFinished={startPolling}
        onClose={closeModal}
      />
    );
  }

  if (phase === "failed") {
    return <WalletFailed currency={currency} handleRetry={handleRetry} type="failed"/>;
  }

  if (phase === "resuming" || (phase === "polling" && !currencyStatus)) {
    return (
      <div className="bg-white rounded w-[420px] flex flex-col items-center gap-4 px-6 py-10">
        <div className="flex items-center justify-center">
          <svg
            className="animate-spin h-10 w-10 text-[#3c329d]"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <p className="body-sm text-(--color-text-body)">
          Checking your {currency} wallet verification status…
        </p>
      </div>
    );
  }

  if (phase === "polling") {
    return <VerificationInProgressModal currency={currency} />;
  }

  // phase === "resolved"
  const status = currencyStatus?.status;

  if (!status || status === "not_started") {
    return (
      <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
        <CardHeader title="Wallet Verification" onClose={closeModal} />
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body)">
            Your {currency} wallet verification hasn't started yet.
          </p>
        </div>
        <div className="px-6 pb-6">
          <Button className="w-full" onClick={handleRetry}>
            Open Wallet
          </Button>
        </div>
      </div>
    );
  }

  if (status === "action_required") {
    return (
      <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
        <CardHeader title="Wallet Verification" onClose={closeModal} />
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body)">
            Your {currency} wallet verification needs additional information.
          </p>
        </div>
        <div className="px-6 pb-6">
          <Button className="w-full" onClick={handleRetry}>
            Continue Verification
          </Button>
        </div>
      </div>
    );
  }

  if (status === "approved") {
    if (currencyStatus?.can_open) {
      return (
        <WalletApproved
          currency={currency}
          message={`Your ${currency} wallet verification is approved and ready to use.`}
          title="Verification approved"
        />
      );
    }

    // Approved but not yet openable — fall back to wallet_status, per spec.
    const walletStatus = currencyStatus?.wallet_status;

    if (walletStatus === "frozen") {
      return (
        <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
          <CardHeader title="Wallet frozen" onClose={closeModal} />
          <ResultIcon tone="failure" />
          <div className="px-6 pb-6">
            <p className="body-sm text-(--color-text-body) text-center">
              Your {currency} wallet is currently frozen. Please contact support
              for help.
            </p>
          </div>
          <div className="px-6 pb-6">
            <Button className="w-full" onClick={closeModal}>
              Done
            </Button>
          </div>
        </div>
      );
    }

    if (walletStatus === "rejected") {
      return (
        <WalletFailed
          currency={currency}
          title="Verification unsuccessful"
          type="rejected"
        />
      );
    }

    // "pending" or "not_created" — verification's done, wallet is still
    // being provisioned.
    return (
      <WalletApproved
        currency={currency}
        message={`Your ${currency} wallet verification is approved and ready to use.`}
        title="Verification approved"
      />
    );
  }

  if (status === "rejected") {
    return (
      <WalletFailed
        currency={currency}
        title="Verification unsuccessful"
        type="rejected"
      />
    );
  }

  if (status === "paused" || status === "offboarded") {
    return (
      <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
        <CardHeader title="Wallet disabled" onClose={closeModal} />
        <ResultIcon tone="failure" />
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) text-center">
            Your {currency} wallet has been {status}. All wallet actions are
            disabled — please contact support for help.
          </p>
        </div>
        <div className="px-6 pb-6">
          <Button className="w-full" aria-label="Close" onClick={closeModal}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
      <CardHeader title="Wallet unavailable" onClose={closeModal} />
      <div className="px-6 pb-6">
        <p className="body-sm text-(--color-text-body)">
          {currency} wallets aren't currently available for your business.
        </p>
      </div>
      <div className="px-6 pb-6">
        <Button className="w-full" onClick={closeModal}>
          Done
        </Button>
      </div>
    </div>
  );
}

export default VerificationStatusModal;
