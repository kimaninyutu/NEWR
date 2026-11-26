import type { ReactNode } from "react";
import { format, parseISO } from "date-fns";
import type { PayrollQuote } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../../common/format-money";
import { costInWallet, fundingSubtotal, rateLabel } from "./process-view";

interface FxRatesCardProps {
  quote: PayrollQuote;
  onRefreshRates: () => void;
  refreshing: boolean;
  /** Rendered at the bottom of the card (the page actions). */
  footer: ReactNode;
}

const TotalRow = ({
  label,
  emphasised = false,
  children,
}: {
  label: string;
  emphasised?: boolean;
  children: ReactNode;
}) => (
  <div className="flex items-center justify-between border-b border-[#EEEEF4] px-6 py-4 sm:px-16">
    <span className={emphasised ? "body-sm-semibold text-[#1D1A27]" : "body-sm text-[#363146]"}>
      {label}
    </span>
    <div className="text-right body-sm-semibold text-[#1D1A27]">{children}</div>
  </div>
);

/** One row per pay currency at the locked rate, and the fees that make up the total. */
export const FxRatesCard = ({ quote, onRefreshRates, refreshing, footer }: FxRatesCardProps) => {
  const { funding, wallet } = quote;
  const inWallet = (amount: number) => formatMoney(amount, funding.currency, 2);
  const total = Number(funding.total_debit);
  const hasSufficientFunds = Number(wallet.balance) >= total;

  return (
    <article className="bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="body-md text-[#1D1A27]">FX Rates</h2>
        <div className="flex items-center gap-10">
          <span className="body-xs text-[#363146]">
            Rates locked at {format(parseISO(funding.locked_at), "HH:mm")}
          </span>
          <button
            type="button"
            disabled={refreshing}
            onClick={onRefreshRates}
            className="rounded bg-[#EEEEF4] px-4 py-2.5 body-xs-semibold text-[#363146] disabled:opacity-50">
            Refresh rates
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-center body-sm text-[#363146]">
          <thead>
            <tr>
              {["Currency", "Local Amount", "Rate", funding.currency].map((column) => (
                <th key={column} className="px-3 py-3 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {funding.groups.map((group) => (
              <tr key={group.currency}>
                <td className="px-3 py-4">{group.currency}</td>
                <td className="px-3 py-4">
                  {formatMoney(Number(group.local_net), group.currency)}
                </td>
                <td className="px-3 py-4">{rateLabel(funding.currency, group)}</td>
                <td className="px-3 py-4">
                  {formatMoney(costInWallet(funding, group.currency), funding.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 border-t border-[#DFDFEA]">
        <TotalRow label="Subtotal">{inWallet(fundingSubtotal(funding))}</TotalRow>
        <TotalRow label="Payout fees">{inWallet(Number(funding.payout_fees))}</TotalRow>
        <TotalRow label="FX fee">{inWallet(Number(funding.fx_fees))}</TotalRow>
        <TotalRow label="Total" emphasised>
          {inWallet(total)}
        </TotalRow>
        <TotalRow label={`${wallet.currency} wallet`} emphasised>
          <p>{inWallet(Number(wallet.balance))}</p>
          <p
            className={`text-[11px] font-normal ${
              hasSufficientFunds ? "text-[#078900]" : "text-[#E34343]"
            }`}>
            {hasSufficientFunds ? "Sufficient Fund" : "Insufficient Fund"}
          </p>
        </TotalRow>
      </div>

      <div className="mt-8">{footer}</div>
    </article>
  );
};
