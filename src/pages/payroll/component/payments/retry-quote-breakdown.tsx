import type { PayrollRetryQuote } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../common/format-money";

const rateFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });

const Row = ({ label, amount, currency }: { label: string; amount: string; currency: string }) => (
  <div className="flex items-center justify-between py-2">
    <dt className="text-[#514A68]">{label}</dt>
    <dd className="text-[#1D1A27]">{formatMoney(Number(amount), currency, 2)}</dd>
  </div>
);

/**
 * What a retry debits: the payout and its fee from the wallet in the payout's
 * currency, or converted from another wallet when that one is short.
 */
export const RetryQuoteBreakdown = ({ quote }: { quote: PayrollRetryQuote }) => {
  const { payout, conversion } = quote;
  const payoutCurrency = payout.wallet.currency;
  // A conversion covers only the shortfall; the payout wallet pays the rest.
  const fromPayoutWallet = conversion ? Number(payout.total) - Number(conversion.converted) : 0;

  return (
    <div className="mb-2 body-sm">
      <dl className="divide-y divide-[#EEEEF4]">
        <Row label="Amount" amount={payout.amount} currency={payoutCurrency} />
        <Row label="Payout fee" amount={payout.fee} currency={payoutCurrency} />
        {conversion ? (
          <>
            <Row label="FX fee" amount={conversion.fx_fee} currency={conversion.from_wallet.currency} />
            {fromPayoutWallet > 0 && (
              <Row
                label={`From your ${payoutCurrency} wallet`}
                amount={String(fromPayoutWallet)}
                currency={payoutCurrency}
              />
            )}
            <Row
              label={`Total from your ${conversion.from_wallet.currency} wallet`}
              amount={conversion.total}
              currency={conversion.from_wallet.currency}
            />
          </>
        ) : (
          <Row
            label={`Total from your ${payoutCurrency} wallet`}
            amount={payout.total}
            currency={payoutCurrency}
          />
        )}
      </dl>
      {conversion && (
        <p className="mt-3 body-xs text-[#514A68]">
          {`Converted from your ${conversion.from_wallet.currency} wallet at 1 ${conversion.from_wallet.currency} = ${rateFormat.format(conversion.rate)} ${payoutCurrency}`}
        </p>
      )}
    </div>
  );
};
