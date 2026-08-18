import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import useRequest from "@/api/hooks/useRequest";
import { walletService } from "@/api/services/wallet.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import Button from "@/components/shared/form/button";
import type { CurrencyVerification } from "@/utils/lib/types/wallet.types";

export const PENDING_WALLET_CURRENCY_KEY = "pending_wallet_currency";

const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 120000;

type Currency = "USD" | "GBP" | "EUR";
type Phase = "no_pending" | "resuming" | "polling" | "resolved" | "failed";

const isCurrency = (value: string | null): value is Currency =>
  value === "USD" || value === "GBP" || value === "EUR";

const getPendingCurrency = (): Currency | null => {
  const pending = sessionStorage.getItem(PENDING_WALLET_CURRENCY_KEY);
  return isCurrency(pending) ? pending : null;
};

const WalletSetup = () => {
  useDocumentTitle("Rolla Business - Wallet Verification");
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId) as string;

  const [currency] = useState<Currency | null>(getPendingCurrency);
  const [phase, setPhase] = useState<Phase>(() =>
    getPendingCurrency() ? "resuming" : "no_pending",
  );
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
    currency && verification ? verification.currencies[currency] : undefined;

  const stopPolling = () => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  };

  // Strip redirect query params before anything else can touch them. This
  // effect has no state to set — currency/phase are resolved once via lazy
  // initial state above.
  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    return stopPolling;
  }, []);

  const checkStatus = () => {
    fetchVerification(undefined, {
      onSuccess: (data) => {
        const status = currency ? data.currencies[currency]?.status : undefined;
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

  const resume = (targetCurrency: Currency) => {
    continueVerification(
      { currency: targetCurrency },
      {
        onSuccess: (data) => {
          const nextUrl = data.action.terms_url ?? data.action.verification_url;
          if (data.action.type === "open_hosted_verification" && nextUrl) {
            sessionStorage.setItem(PENDING_WALLET_CURRENCY_KEY, targetCurrency);
            window.location.href = nextUrl;
            return;
          }
          sessionStorage.removeItem(PENDING_WALLET_CURRENCY_KEY);
          startPolling();
        },
        onError: () => {
          sessionStorage.removeItem(PENDING_WALLET_CURRENCY_KEY);
          setPhase("failed");
        },
      },
    );
  };

  // Kick off the resume-on-return exactly once, for the currency resolved at
  // mount. Retries triggered by the buttons below call resume() directly
  // from their own click handlers instead of through this effect.
  useEffect(() => {
    if (currency) resume(currency);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency]);

  const handleRetry = () => {
    if (!currency) return;
    setPhase("resuming");
    resume(currency);
  };

  const handleManualRefresh = () => {
    checkStatus();
  };

  const renderBody = () => {
    if (phase === "no_pending") {
      return (
        <>
          <p className="body-sm text-(--color-text-body)">
            There's no wallet verification in progress for this session.
          </p>
          <Button className="w-full mt-4" onClick={() => navigate("/accounts")}>
            Back to Accounts
          </Button>
        </>
      );
    }

    if (phase === "failed") {
      return (
        <>
          <p className="body-sm text-(--color-text-body)">
            We couldn't check your {currency} wallet verification status right
            now. Please try again.
          </p>
          <Button className="w-full mt-4" onClick={handleRetry}>
            Try Again
          </Button>
        </>
      );
    }

    if (phase === "resuming" || (phase === "polling" && !currencyStatus)) {
      return (
        <p className="body-sm text-(--color-text-body)">
          Checking your {currency} wallet verification status…
        </p>
      );
    }

    if (phase === "polling") {
      return (
        <>
          <p className="body-sm text-(--color-text-body)">
            Your {currency} wallet verification is being reviewed.
          </p>
          <p className="body-sm text-(--color-text-caption) mt-2">
            No action is needed from you right now. This page will update
            automatically.
          </p>
        </>
      );
    }

    // phase === "resolved"
    const status = currencyStatus?.status;

    if (!status || status === "not_started") {
      return (
        <>
          <p className="body-sm text-(--color-text-body)">
            Your {currency} wallet verification hasn't started yet.
          </p>
          <Button className="w-full mt-4" onClick={handleRetry}>
            Open Wallet
          </Button>
        </>
      );
    }

    if (status === "action_required") {
      return (
        <>
          <p className="body-sm text-(--color-text-body)">
            Your {currency} wallet verification needs additional information.
          </p>
          <Button className="w-full mt-4" onClick={handleRetry}>
            Continue Verification
          </Button>
        </>
      );
    }

    if (status === "under_review") {
      return (
        <>
          <p className="body-sm text-(--color-text-body)">
            Your {currency} wallet verification is still being reviewed.
          </p>
          <p className="body-sm text-(--color-text-caption) mt-2">
            We'll update you once the review is complete.
          </p>
          <Button
            color="WHITE"
            className="w-full mt-4"
            onClick={handleManualRefresh}>
            Refresh Status
          </Button>
        </>
      );
    }

    if (status === "approved") {
      return (
        <>
          <p className="body-sm text-(--color-text-body)">
            Your {currency} wallet verification is approved.
          </p>
          <Button className="w-full mt-4" onClick={() => navigate("/accounts")}>
            {currencyStatus?.can_open ? "Open Wallet" : "Back to Accounts"}
          </Button>
        </>
      );
    }

    if (status === "rejected") {
      return (
        <p className="body-sm text-(--color-text-body)">
          We're unable to verify your {currency} wallet at this time. Please
          contact support for help.
        </p>
      );
    }

    return (
      <p className="body-sm text-(--color-text-body)">
        Your {currency} wallet isn't available right now. Please contact
        support for help.
      </p>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="bg-white rounded w-[420px] flex flex-col gap-4 px-6 py-8 border border-[#EEEEF4]">
        <h2 className="h6 text-(--color-text-heading)">Wallet Verification</h2>
        {renderBody()}
      </div>
    </div>
  );
};

export default WalletSetup;
