import FormatCurrency from "@/components/shared/format-currency";
import {
  CADIcon,
  EURIcon,
  GBPIcon,
  NGNIcon,
  USDIcon,
} from "@/components/shared/icons";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import { Link } from "react-router";
import { useModal } from "@/utils/hooks/useModal";
import VerificationInProgressModal from "./wallet-usd/verification-in-progress-modal";

const WalletCard = ({
  account_id,
  currency,
  balance,
  ledger_balance,
  status,
}: WalletData) => {
  const { openModal } = useModal();
  const isActive = status === "active";

  const isGlobalCurrency =
    currency === "USD" || currency === "GBP" || currency === "EUR";
  const isUnderReview = isGlobalCurrency && status === "pending";

  const renderCurrency = (currency: string) => {
    switch (currency) {
      case "NGN":
        return (
          <div className="flex items-center gap-1">
            <NGNIcon />
            <span className="text-base font-semibold text-(--color-text-body)">
              Nigerian Naira (NGN)
            </span>
          </div>
        );
      case "CAD":
        return (
          <div className="flex items-center gap-1">
            <CADIcon />
            <span className="text-base font-semibold text-(--color-text-body)">
              Canadian Dollar (CAD)
            </span>
          </div>
        );
      case "USD":
        return (
          <div className="flex items-center gap-1">
            <USDIcon />
            <span className="text-base font-semibold text-(--color-text-body)">
              United States Dollars (USD)
            </span>
          </div>
        );
      case "EUR":
        return (
          <div className="flex items-center gap-1">
            <EURIcon />
            <span className="text-base font-semibold text-(--color-text-body)">
              Euro (EUR)
            </span>
          </div>
        );
      case "GBP":
        return (
          <div className="flex items-center gap-1">
            <GBPIcon />
            <span className="text-base font-semibold text-(--color-text-body)">
              British Pound (GBP)
            </span>
          </div>
        );
      default:
        return;
    }
  };

  const cardContent = (
    <>
      <div className="flex items-center justify-between">
        {renderCurrency(currency)}
        {/* {account_name && (
            <span className="body-sm text-(--color-text-caption)">
              {account_name}
            </span>
          )} */}

        {/* Status Badge */}
        <span
          className={`flex items-center justify-center text-xs px-2 h-5 rounded capitalize ${
            isUnderReview
              ? "bg-(--color-surface-warning) text-(--color-text-warning)"
              : isActive
                ? "bg-(--color-surface-success) text-(--color-text-success)"
                : "bg-(--color-surface-disabled) text-(--color-text-disabled)"
          }`}>
          {isUnderReview ? "Under Review" : status}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <p className="body-md text-(--color-text-caption)">Available Balance</p>
        <FormatCurrency
          amount={parseFloat(balance)}
          code={currency}
          className="h5 font-semibold leading-tight text-(--color-text-active)"
        />
        <p className="body-md text-(--color-text-caption)">
          Ledger:{" "}
          <FormatCurrency amount={parseFloat(ledger_balance)} code={currency} />
        </p>
      </div>
    </>
  );

  const cardClassName =
    "w-full h-[182px] bg-(--color-surface-primary) border border-[#EEEEF4] rounded p-6 flex flex-col justify-between cursor-pointer text-left";

  if (isUnderReview) {
    return (
      <button
        type="button"
        className={cardClassName}
        onClick={() =>
          openModal(<VerificationInProgressModal currency={currency} />)
        }>
        {cardContent}
      </button>
    );
  }

  return (
    <Link className={cardClassName} to={`/wallet/${account_id}`}>
      {cardContent}
    </Link>
  );
};

export default WalletCard;
