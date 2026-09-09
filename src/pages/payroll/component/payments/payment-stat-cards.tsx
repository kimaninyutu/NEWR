import type { ReactNode } from "react";
import {
  AlertIcon,
  MinusIcon,
  USDIcon
} from "@/components/shared/icons";
import { paymentStats } from "./data";

const statIcons: ReactNode[] = [
  <USDIcon />,
  <AlertIcon />,
  <MinusIcon />,

];

export const PaymentStatCards = () => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {paymentStats.map((stat, index) => (
      <div
        key={stat.label}
        className="min-h-[120px] border border-[#EEEEF4] bg-white px-4 py-3 space-y-3">
        <div className="flex items-center gap-1.5 body text-[#363146]">
          <span className="shrink-0">{statIcons[index]}</span>
          {stat.label}
        </div>
        <p
          className={`mt-3 h5 ${
            stat.primaryValue ? "text-[#3C329D]" : "text-[#1D1A27]"
          }`}>
          {stat.value}
        </p>
        <p className="mt-1 body-sm text-(--color-text-caption)">{stat.caption}</p>
        <p className="mt-1 body-xs text-[#078900]">{stat.delta}</p>
      </div>
    ))}
  </div>
);
