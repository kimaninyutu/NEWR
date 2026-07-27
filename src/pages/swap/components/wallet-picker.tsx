import { useEffect, useRef, useState } from "react";
import { CurrencyIcon } from "@/components/shared/currency-info";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import FormatCurrency from "@/components/shared/format-currency";
import type { WalletData } from "@/utils/lib/types/wallet.types";

interface WalletPickerProps {
  wallets: WalletData[];
  selected: WalletData | undefined;
  excludeCurrency?: string;
  onSelect: (wallet: WalletData) => void;
}

const WalletPicker = ({ wallets, selected, excludeCurrency, onSelect }: WalletPickerProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const options = wallets.filter((w) => w.currency !== excludeCurrency);

  return (
    <div className="w-full mt-3 p-6 rounded-[4px] border border-(--color-focus)">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {selected && <span className="mr-2 inline-flex"><CurrencyIcon currency={selected.currency} /></span>}
          <span className="body-sm">{selected ? CURRENCY_NAMES[selected.currency] || selected.currency : "Select wallet"}</span>
          <div className="w-[46px] h-[26px] p-[5px] bg-(--color-surface-success) rounded-[4px] ml-10 flex items-center justify-center">
            <span className="font-normal body-xs text-(--color-text-success)">Active</span>
          </div>
        </div>

        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="bg-[#EEEEF4] text-(--color-text-caption) body-xs font-medium h-7 w-[104px] cursor-pointer"
          >
            Change Wallet
          </button>
          {open && (
            <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-lg shadow-lg min-w-[200px]">
              {options.map((w) => (
                <button
                  key={w.account_id}
                  type="button"
                  onClick={() => {
                    onSelect(w);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 body-xs hover:bg-gray-50 flex items-center gap-2 first:rounded-t-lg last:rounded-b-lg cursor-pointer ${
                    selected?.account_id === w.account_id ? "font-semibold" : ""
                  }`}
                >
                  <CurrencyIcon currency={w.currency} />
                  {w.currency} &mdash; <FormatCurrency amount={parseFloat(w.ledger_balance)} code={w.currency} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center mt-4">
        <span className="body-xs text-(--color-text-caption)">Available Balance:&nbsp;&nbsp;&nbsp;&nbsp;</span>
        {selected && (
          <span className="body-xs font-semibold text-(--color-text-active)">
            <FormatCurrency amount={parseFloat(selected.ledger_balance)} code={selected.currency} />
          </span>
        )}
      </div>
    </div>
  );
};

export default WalletPicker;
