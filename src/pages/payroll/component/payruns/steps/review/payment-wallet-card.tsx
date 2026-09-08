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

interface PaymentWalletCardProps {
  wallet: WalletOption;
}

const currencyIcons: Record<string, ReactNode> = {
  USD: <USDIcon />,
  GBP: <GBPIcon />,
  NGN: <NGNIcon />,
  CAD: <CADIcon />,
  EUR: <EURIcon />,
};

export const PaymentWalletCard = ({ wallet }: PaymentWalletCardProps) => (
  <article className="h-[210px]  border border-[#EEEEF4] bg-white p-4 rounded">
    <h2 className="body-lg-semibold text-[#1D1A27]">Payment Wallet</h2>
    <div className="mt-7 mb-5 flex items-center justify-between">
      <span className="flex items-center gap-2 body-sm text-[#363146]">
        <span className="shrink-0">{currencyIcons[wallet.currency]}</span>
        {wallet.name}
      </span>
      <span className="h-fit rounded bg-[#D6F5D3] px-2 py-0.5 text-[10px] text-[#078900]">
        {wallet.status}
      </span>
    </div>
    <div>
      <p className="mt-3 body-md text-(--color-text-caption)">
        Available Balance
      </p>
      <FormatCurrency
        amount={Number(wallet.balance)}
        code={wallet.currency}
        className="mt-1 block h5 text-[#3C329D]"
      />
    </div>
  </article>
);
