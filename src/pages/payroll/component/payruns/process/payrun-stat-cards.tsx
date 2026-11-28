import type { ReactNode } from "react";
import { MinusIcon, USDIcon } from "@/components/shared/icons";
import type { PayrollRunSummary } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../../common/format-money";
import { employeeDeductions } from "./process-view";

interface PayrunStatCardsProps {
  run: PayrollRunSummary;
  /** From the quote: FX fees depend on the locked rates. Unknown while the run cannot be priced. */
  fxFees: string | undefined;
}

/** The run's totals, in the wallet currency. */
export const PayrunStatCards = ({ run, fxFees }: PayrunStatCardsProps) => {
  const cards: { label: string; amount: number | undefined; icon: ReactNode }[] = [
    { label: "Total Employer Cost", amount: Number(run.totals.total_cost), icon: <USDIcon /> },
    { label: "Employee Deductions", amount: employeeDeductions(run.totals), icon: <MinusIcon /> },
    { label: "Net Pay", amount: Number(run.totals.net), icon: <USDIcon /> },
    { label: "FX Fees", amount: fxFees === undefined ? undefined : Number(fxFees), icon: <MinusIcon /> },
  ];

  return (
    <section aria-label="Pay run totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="space-y-4 border border-[#EEEEF4] bg-white px-6 py-7">
          <p className="flex items-center gap-2 body-md text-[#1D1A27]">
            {card.icon}
            {card.label}
          </p>
          <p className="h5 text-[#3C329D]">
            {card.amount === undefined ? "—" : formatMoney(card.amount, run.currency, 2)}
          </p>
        </div>
      ))}
    </section>
  );
};
