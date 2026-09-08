import type { ReactNode } from "react";
import {
  CADIcon,
  GBPIcon,
  NGNIcon,
  USDIcon,
  EURIcon,
} from "@/components/shared/icons";
import FormatCurrency from "@/components/shared/format-currency";
import type { WalletOption } from "../../data";

interface WalletOptionListProps {
  wallets: WalletOption[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const currencyIcons: Record<string, ReactNode> = {
  USD: <USDIcon />,
  GBP: <GBPIcon />,
  NGN: <NGNIcon />,
  CAD: <CADIcon />,
  EUR: <EURIcon />,
};

export const WalletOptionList = ({
  wallets,
  selectedId,
  onSelect,
}: WalletOptionListProps) => (
  <div className="flex flex-col gap-8">
    {wallets.map((wallet) => {
      const selected = wallet.id === selectedId;
      return (
        <button
          key={wallet.id}
          type="button"
          onClick={() => onSelect(wallet.id)}
          className={`flex h-[86px] w-full items-center justify-between gap-7 rounded border px-4 py-3.5 text-left transition-colors ${
            selected
              ? "border-[#3C329D] "
              : "border-[#DFDFEA] hover:border-[#C7C2E6]"
          }`}>
          <span className="flex items-center gap-3">
            <span className="shrink-0">{currencyIcons[wallet.currency]}</span>
            <span>
              <span className="block body-sm-semibold text-[#1D1A27]">
                {wallet.name}
              </span>
              <span className="mt-1 block body-xs text-[#514A68]">
                Available Balance:{" "}
                <FormatCurrency
                  amount={Number(wallet.balance)}
                  code={wallet.currency}
                  className="text-[#3C329D]"
                />
              </span>
            </span>
          </span>
          <span className="h-fit rounded bg-[#D6F5D3] px-2 py-0.5 text-[10px] text-[#078900]">
            {wallet.status}
          </span>
        </button>
      );
    })}
  </div>
);
