import type { ReactNode } from "react";
import FormatCurrency from "@/components/shared/format-currency";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import type { PayrollWallet } from "@/utils/lib/types/payroll.types";
import { WalletCurrencyIcon } from "../components/wallet-currency-icon";

interface ScheduleWalletCardProps {
  wallet: PayrollWallet | null;
  /** The "Change Wallet" / "Choose Wallet" button. */
  action: ReactNode;
}

/** The wallet a schedule is funded from, or a prompt to choose one. */
export const ScheduleWalletCard = ({ wallet, action }: ScheduleWalletCardProps) => (
  <div className="flex items-start justify-between gap-4 border border-[#EEEEF4] p-6">
    {wallet ? (
      <div className="space-y-4">
        <p className="flex items-center gap-2 body-md text-[#1D1A27]">
          <WalletCurrencyIcon currency={wallet.currency} />
          {CURRENCY_NAMES[wallet.currency] ?? wallet.currency}
        </p>
        <div>
          <p className="body-sm text-[#514A68]">Available Balance</p>
          <FormatCurrency
            amount={Number(wallet.balance)}
            code={wallet.currency}
            className="mt-1 block h5 text-[#3C329D]"
          />
        </div>
      </div>
    ) : (
      <p className="body-sm text-[#514A68]">
        No wallet yet. Choose the wallet this schedule is paid from.
      </p>
    )}
    <div className="flex flex-col items-end gap-12">
      {wallet && (
        <span className="rounded bg-[#D6F5D3] px-1 py-0.5 text-[10px] capitalize text-[#078900]">
          {wallet.status}
        </span>
      )}
      {action}
    </div>
  </div>
);
