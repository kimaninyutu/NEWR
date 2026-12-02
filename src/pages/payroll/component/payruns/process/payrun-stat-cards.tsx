import type { ReactNode } from "react";
import { MinusIcon, USDIcon } from "@/components/shared/icons";
import type { PayrollQuote } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../../common/format-money";
import { employeeDeductions } from "./process-view";

interface PayrunStatCardsProps {
  /** The run priced at the locked rates. Undefined while the run cannot be priced. */
  quote: PayrollQuote | undefined;
}

/** The run's totals in the wallet currency, at the rates the quote locked. */
export const PayrunStatCards = ({ quote }: PayrunStatCardsProps) => {
  const totals = quote?.locked_totals;
  const cards: { label: string; amount: number | undefined; icon: ReactNode }[] = [
    { label: "Total Employer Cost", amount: totals && Number(totals.total_cost), icon: <USDIcon /> },
    { label: "Employee Deductions", amount: totals && employeeDeductions(totals), icon: <MinusIcon /> },
    { label: "Net Pay", amount: totals && Number(totals.net), icon: <USDIcon /> },
    { label: "FX Fees", amount: quote && Number(quote.funding.fx_fees), icon: <MinusIcon /> },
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
            {quote && card.amount !== undefined
              ? formatMoney(card.amount, quote.funding.currency, 2)
              : "—"}
          </p>
        </div>
      ))}
    </section>
  );
};
