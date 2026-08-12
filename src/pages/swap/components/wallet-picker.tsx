import { useState } from "react";
import { CurrencyIcon } from "@/components/shared/currency-info";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import FormatCurrency from "@/components/shared/format-currency";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import WalletSelectModal from "./wallet-select-modal";

interface WalletPickerProps {
  wallets: WalletData[];
  selected: WalletData | undefined;
  excludeCurrency?: string;
  description: string;
  onSelect: (wallet: WalletData) => void;
}

const WalletPicker = ({
  wallets,
  selected,
  excludeCurrency,
  description,
  onSelect,
}: WalletPickerProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full mt-3 p-6 rounded-[4px] border border-(--color-focus)">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {selected && (
            <span className="mr-2 inline-flex">
              <CurrencyIcon currency={selected.currency} />
            </span>
          )}
          <span className="body-sm">
            {selected ? CURRENCY_NAMES[selected.currency] || selected.currency : "Select wallet"}
          </span>
          <div className="w-[46px] h-[26px] p-[5px] bg-(--color-surface-success) rounded-[4px] ml-10 flex items-center justify-center">
            <span className="font-normal body-xs text-(--color-text-success)">Active</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-[#EEEEF4] text-(--color-text-caption) body-xs font-medium h-7 w-[104px] cursor-pointer"
        >
          Change Wallet
        </button>
      </div>

      <div className="flex items-center mt-4">
        <span className="body-xs text-(--color-text-caption)">Available Balance:&nbsp;&nbsp;&nbsp;&nbsp;</span>
        {selected && (
          <span className="body-xs font-semibold text-(--color-text-active)">
            <FormatCurrency amount={parseFloat(selected.ledger_balance)} code={selected.currency} />
          </span>
        )}
      </div>

      <WalletSelectModal
        isOpen={open}
        wallets={wallets}
        selected={selected}
        excludeCurrency={excludeCurrency}
        description={description}
        onSelect={onSelect}
        onClose={() => setOpen(false)}
      />
    </div>
  );
};

export default WalletPicker;
