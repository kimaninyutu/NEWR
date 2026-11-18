import type { ReactNode } from "react";
import { formatMoney } from "../../../common/format-money";
import type { FxRate, PayrunTotals } from "./data";

interface FxRatesCardProps {
  rates: FxRate[];
  totals: PayrunTotals;
  lockedAt: string;
  onRefreshRates: () => void;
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

export const FxRatesCard = ({ rates, totals, lockedAt, onRefreshRates, footer }: FxRatesCardProps) => {
  const usd = (amount: number) => formatMoney(amount, totals.currency, 2);
  const hasSufficientFunds = totals.walletBalance >= totals.total;

  return (
    <article className="bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="body-md text-[#1D1A27]">FX Rates</h2>
        <div className="flex items-center gap-10">
          <span className="body-xs text-[#363146]">Rates locked at {lockedAt}</span>
          <button
            type="button"
            onClick={onRefreshRates}
            className="rounded bg-[#EEEEF4] px-4 py-2.5 body-xs-semibold text-[#363146]">
            Refresh rates
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-center body-sm text-[#363146]">
          <thead>
            <tr>
              {["Country", "Local Amount", "Rate", "USD"].map((column) => (
                <th key={column} className="px-3 py-3 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rates.map((rate) => (
              <tr key={rate.country}>
                <td className="px-3 py-4">{rate.country}</td>
                <td className="px-3 py-4">{formatMoney(rate.localAmount, rate.currency)}</td>
                <td className="px-3 py-4">{rate.rate}</td>
                <td className="px-3 py-4">{formatMoney(rate.usd, "USD")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 border-t border-[#DFDFEA]">
        <TotalRow label="Subtotal">{usd(totals.subtotal)}</TotalRow>
        <TotalRow label={`FX fee (${totals.fxFeeRate})`}>{usd(totals.fxFees)}</TotalRow>
        <TotalRow label="Total" emphasised>
          {usd(totals.total)}
        </TotalRow>
        <TotalRow label={`${totals.currency} wallet`} emphasised>
          <p>{usd(totals.walletBalance)}</p>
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
