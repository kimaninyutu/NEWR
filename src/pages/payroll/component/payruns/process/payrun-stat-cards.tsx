import type { ReactNode } from "react";
import { MinusIcon, USDIcon } from "@/components/shared/icons";
import { formatMoney } from "../../../common/format-money";
import type { PayrunTotals } from "./data";

export const PayrunStatCards = ({ totals }: { totals: PayrunTotals }) => {
  const cards: { label: string; amount: number; icon: ReactNode }[] = [
    { label: "Total Employer Cost", amount: totals.totalEmployerCost, icon: <USDIcon /> },
    { label: "Employee Deductions", amount: totals.employeeDeductions, icon: <MinusIcon /> },
    { label: "Net Pay", amount: totals.netPay, icon: <USDIcon /> },
    { label: "FX Fees", amount: totals.fxFees, icon: <MinusIcon /> },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="space-y-4 border border-[#EEEEF4] bg-white px-6 py-7">
          <p className="flex items-center gap-2 body-md text-[#1D1A27]">
            {card.icon}
            {card.label}
          </p>
          <p className="h5 text-[#3C329D]">{formatMoney(card.amount, totals.currency, 2)}</p>
        </div>
      ))}
    </div>
  );
};
