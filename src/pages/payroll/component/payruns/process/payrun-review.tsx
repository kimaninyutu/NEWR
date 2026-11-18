import Checkbox from "@/components/shared/form/checkbox";
import { formatMoney } from "../../../common/format-money";
import type { FxRate, PayrunTotals } from "./data";

interface PayrunReviewProps {
  rates: FxRate[];
  totals: PayrunTotals;
  ratesLockedUntil: string;
  disbursementDate: string;
  authorized: boolean;
  onAuthorizedChange: (authorized: boolean) => void;
}

const listFormat = new Intl.ListFormat("en", { style: "long", type: "conjunction" });

const CheckCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="7" stroke="#078900" strokeWidth="1.3" />
    <path
      d="M5.2 8.2l1.9 1.9 3.7-3.9"
      stroke="#078900"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Review page content: pre-submit checks, cost by country and what submitting does. */
export const PayrunReview = ({
  rates,
  totals,
  ratesLockedUntil,
  disbursementDate,
  authorized,
  onAuthorizedChange,
}: PayrunReviewProps) => {
  const usd = (amount: number) => formatMoney(amount, totals.currency, 2);
  const convertedCurrencies = rates
    .map((rate) => rate.currency)
    .filter((currency) => currency !== totals.currency);

  const checks = [
    "All included people have the tax details they need",
    `Pay date is a business day in all ${rates.length} countries`,
    `Wallet covers the total, leaving ${usd(totals.walletBalance - totals.total)}`,
    `FX rates are locked until ${ratesLockedUntil} today`,
  ];

  const submissionSteps = [
    `${usd(totals.total)} is reserved from your ${totals.currency} wallet now, including ${usd(totals.fxFees)} in FX fees.`,
    `Amounts are converted to ${listFormat.format(convertedCurrencies)} at the locked rates.`,
    `The platform pays everyone on ${disbursementDate}, in their local currency.`,
    "Payslips are generated and shared, and statutory remittances are scheduled.",
  ];

  return (
    <>
      <article className="bg-white px-6 py-8 sm:px-10">
        <h2 className="body-sm-semibold text-[#1D1A27]">Checks</h2>
        <ul className="mt-5 space-y-4">
          {checks.map((check) => (
            <li key={check} className="flex items-center gap-3 body-xs text-[#363146]">
              <CheckCircleIcon />
              {check}
            </li>
          ))}
        </ul>
      </article>

      <article className="bg-white p-4 sm:p-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-center body-sm text-[#363146]">
            <thead>
              <tr className="border-b border-[#EEEEF4]">
                {["Country", "People", "Local Amount", "Rate", "Cost (USD)"].map((column) => (
                  <th key={column} className="px-3 py-3 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rates.map((rate) => (
                <tr key={rate.country} className="border-b border-[#EEEEF4] last:border-0">
                  <td className="px-3 py-4">{rate.country}</td>
                  <td className="px-3 py-4">{rate.people}</td>
                  <td className="px-3 py-4">{formatMoney(rate.localAmount, rate.currency)}</td>
                  <td className="px-3 py-4">{rate.rate}</td>
                  <td className="px-3 py-4">{formatMoney(rate.usd, "USD")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 rounded-lg bg-[#F5F5FF] px-4 py-5">
          <p className="body-xs-semibold text-[#1D1A27]">What happens when you submit</p>
          <ul className="mt-4 list-disc space-y-4 pl-5 body-xs text-[#1D1A27]">
            {submissionSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>

        <Checkbox
          className="mt-6"
          checked={authorized}
          onChange={onAuthorizedChange}
          label={`I have reviewed the figures and authorize this payrun for ${usd(totals.total)}.`}
        />
      </article>
    </>
  );
};
