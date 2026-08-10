/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { CurrencyIcon } from "@/components/shared/currency-info";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";
import FormatCurrency from "@/components/shared/format-currency";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import type { WalletData } from "@/utils/lib/types/wallet.types";

interface WalletSelectModalProps {
  isOpen: boolean;
  wallets: WalletData[];
  selected: WalletData | undefined;
  excludeCurrency?: string;
  description: string;
  onSelect: (wallet: WalletData) => void;
  onClose: () => void;
}

const WalletSelectModal = ({
  isOpen,
  wallets,
  selected,
  excludeCurrency,
  description,
  onSelect,
  onClose,
}: WalletSelectModalProps) => {
  const [picked, setPicked] = useState(selected);

  useEffect(() => {
    if (isOpen) setPicked(selected);
  }, [isOpen, selected, excludeCurrency]);

  if (!isOpen) return null;

  const options = wallets.filter((w) => w.currency !== excludeCurrency);

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[402px] rounded-[4px] bg-white p-6 shadow-xl">
        <div className="w-full flex justify-between items-center">
          <h2 className="body-lg font-semibold text-(--color-text-heading)">
            Select Wallet
          </h2>
          <button onClick={onClose} className="cursor-pointer">
            <CloseIcon color="#F04C4C" />
          </button>
        </div>

        <p className="mt-2 mb-5 font-normal body-sm text-(--color-text-body)">
          {description}
        </p>

        <div className="space-y-3 max-h-[320px] overflow-y-auto">
          {options.map((w) => {
            const isPicked = picked?.account_id === w.account_id;
            return (
              <button
                key={w.account_id}
                type="button"
                onClick={() => setPicked(w)}
                className={`w-full text-left p-4 rounded-[4px] border transition-colors cursor-pointer ${
                  isPicked
                    ? "border-(--color-focus) bg-(--color-focus)/5"
                    : "border-(--color-focus)/30 hover:bg-gray-50"
                }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CurrencyIcon currency={w.currency} />
                    <span className="body-sm font-semibold text-(--color-text-heading)">
                      {CURRENCY_NAMES[w.currency] || w.currency}
                    </span>
                  </div>
                  {w.status === "active" && (
                    <div className="px-[5px] py-[3px] bg-(--color-surface-success) rounded-[4px] flex items-center justify-center">
                      <span className="font-normal body-xs text-(--color-text-success)">
                        Active
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-2">
                  <span className="body-xs text-(--color-text-caption)">
                    Available Balance:{" "}
                  </span>
                  <span className="body-xs font-semibold text-(--color-text-active)">
                    <FormatCurrency amount={parseFloat(w.ledger_balance)} code={w.currency} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 mt-6 w-full">
          <Button onClick={onClose} color="WHITE" size="SMALL" className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (picked) onSelect(picked);
              onClose();
            }}
            disabled={!picked}
            size="SMALL"
            className="flex-1">
            Select Wallet
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WalletSelectModal;
