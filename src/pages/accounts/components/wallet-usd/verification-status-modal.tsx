import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useModal } from "@/utils/hooks/useModal";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import type { CurrencyVerification } from "@/utils/lib/types/wallet.types";
import {
  clearPendingVerification,
  hasVisitedTerms,
  markTermsVisited,
  setPendingVerification,
  takePendingVerificationUrl,
} from "./pending-wallet-currency";
import VerificationInProgressModal from "./verification-in-progress-modal";

const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 120000;

type Phase = "resuming" | "polling" | "resolved" | "failed";

interface VerificationStatusModalProps {
  currency: "USD" | "GBP" | "EUR";
}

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

// Popup shown after redirecting back from hosted verification (or when
// resuming/checking status). Rendered via openModal over /accounts — see
// wallet-setup.tsx, which owns the redirect route itself.
const VerificationStatusModal = ({
  currency,
}: VerificationStatusModalProps) => {
  const { closeModal } = useModal();
  const businessId = useSelector(selectBusinessId) as string;
  const [phase, setPhase] = useState<Phase>("resuming");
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

  const startPolling = () => {
    setPhase("polling");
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

  // Asks the backend for the next hosted URL and opens it. Used both by the
  // explicit "Open Wallet" / "Continue Verification" / "Try Again" buttons
  // and automatically by resume() below when there's nothing cached.
  const handleContinueVerification = () => {
    setPhase("resuming");
    continueVerification(
      { currency },
      {
        onSuccess: (data) => {
          console.log("[wallet-verification] continue() action =", data.action);
          const { terms_url, verification_url } = data.action;
          // The backend hands back BOTH URLs on every call regardless of
          // whether terms were already accepted — it isn't tracking that
          // for us. Once we've sent the user through terms_url ourselves,
          // prefer verification_url so we don't loop them through terms
          // again just because the backend keeps re-sending it.
          const nextUrl = hasVisitedTerms(currency)
            ? (verification_url ?? terms_url)
            : (terms_url ?? verification_url);
          if (data.action.type === "open_hosted_verification" && nextUrl) {
            if (nextUrl === terms_url) markTermsVisited(currency);
            setPendingVerification(currency);
            window.location.href = nextUrl;
            return;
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

  // Automatic, on-landing resume: per contract, terms_url and
  // verification_url arrive together up front — verification_url was
  // cached before we redirected to terms_url, so open it directly now
  // without any network round-trip. If nothing's cached (already
  // consumed, or this wasn't a same-session redirect-back), ask the
  // backend directly via the same continue logic instead of parking the
  // user on an intermediate "needs additional information" card they'd
  // have to click through — handleContinueVerification's own
  // terms-vs-verification preference keeps this safe from looping back
  // through terms_url.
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
    handleContinueVerification();
  };

  const handleRetry = () => {
    handleContinueVerification();
  };

  // takePendingVerificationUrl() is a destructive read (it clears the cached
  // URL once consumed). StrictMode double-invokes mount effects in dev,
  // which would otherwise consume the cache on the first pass and find it
  // empty on the second. Guard so the initial resume only ever really runs
  // once; handleRetry's explicit call is unaffected.
  const hasAutoResumed = useRef(false);
  useEffect(() => {
    if (hasAutoResumed.current) return;
    hasAutoResumed.current = true;
    resume();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "failed") {
    return (
      <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
        <CardHeader title="Verification check failed" onClose={closeModal} />
        <ResultIcon tone="failure" />
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) text-center">
            We couldn't check your {currency} wallet verification status right
            now. Please try again.
          </p>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <Button color="WHITE" className="flex-1" onClick={closeModal}>
            Close
          </Button>
          <Button className="flex-1" onClick={handleRetry}>
            Try Again
          </Button>
        </div>
      </div>
    );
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
        <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
          <CardHeader title="Verification approved" onClose={closeModal} />
          <ResultIcon tone="success" />
          <div className="px-6 pb-6">
            <p className="body-sm text-(--color-text-body) text-center">
              Your {currency} wallet verification is approved and ready to
              use.
            </p>
          </div>
          <div className="px-6 pb-6">
            <Button className="w-full" onClick={closeModal}>
              Open Wallet
            </Button>
          </div>
        </div>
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
              Your {currency} wallet is currently frozen. Please contact
              support for help.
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
        <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
          <CardHeader title="Wallet unavailable" onClose={closeModal} />
          <ResultIcon tone="failure" />
          <div className="px-6 pb-6">
            <p className="body-sm text-(--color-text-body) text-center">
              We're unable to set up your {currency} wallet at this time.
              Please contact support for help.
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

    // "pending" or "not_created" — verification's done, wallet is still
    // being provisioned.
    return (
      <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
        <CardHeader title="Verification approved" onClose={closeModal} />
        <ResultIcon tone="success" />
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) text-center">
            Your {currency} wallet verification is approved. Your wallet is
            being set up and will be ready shortly.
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

  if (status === "rejected") {
    return (
      <div className="bg-white rounded w-[420px] flex flex-col max-h-[90vh] overflow-y-auto">
        <CardHeader title="Verification unsuccessful" onClose={closeModal} />
        <ResultIcon tone="failure" />
        <div className="px-6 pb-6">
          <p className="body-sm text-(--color-text-body) text-center">
            We're unable to verify your {currency} wallet at this time. Please
            contact support for help.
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
};

export default VerificationStatusModal;
