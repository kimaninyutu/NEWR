import FormatCurrency from "@/components/shared/format-currency";
import type { Account } from "@/utils/lib/types/accounts.types";
import { Link } from "react-router";

const WalletCard = ({
  currency,
  code,
  ledger_balance,
  status,
  symbol,
  available_balance,
  id,
}: Account) => {
  const isActive = status === "active";

  return (
    <Link
      className="w-full h-[182px] bg-(--color-surface-primary) border border-[#EEEEF4] rounded p-6 flex flex-col justify-between cursor-pointer"
      to={`/accounts/${id}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full flex items-center justify-center">
            <span className="body-md font-semibold text-(--color-icon-body)">
              {symbol}
            </span>
          </div>
          <span className="text-base font-semibold text-(--color-text-body)">
            {currency} ({code})
          </span>
        </div>

        {/* Status Badge */}
        <span
          className={`flex items-center justify-center text-xs w-10 h-5 p-1.5 rounded ${
            isActive
              ? "bg-(--color-surface-success) text-(--color-text-success)"
              : "bg-(--color-surface-disabled) text-(--color-text-disabled)"
          }`}
        >
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <p className="body-md text-(--color-text-caption)">Available Balance</p>
        <FormatCurrency
          amount={available_balance}
          code={code}
          className="h5 font-semibold leading-tight text-(--color-text-active)"
        />
        <p className="body-md text-(--color-text-caption)">
          Ledger: <FormatCurrency amount={ledger_balance} code={code} />
        </p>
      </div>
    </Link>
  );
};

export default WalletCard;
