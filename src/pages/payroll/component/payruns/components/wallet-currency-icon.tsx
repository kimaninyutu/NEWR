import type { ReactNode } from "react";
import { CADIcon, EURIcon, GBPIcon, NGNIcon, USDIcon } from "@/components/shared/icons";

const CURRENCY_ICONS: Record<string, ReactNode> = {
  USD: <USDIcon />,
  GBP: <GBPIcon />,
  NGN: <NGNIcon />,
  CAD: <CADIcon />,
  EUR: <EURIcon />,
};

export const WalletCurrencyIcon = ({ currency }: { currency: string }) => (
  <span className="shrink-0">{CURRENCY_ICONS[currency] ?? <USDIcon />}</span>
);
