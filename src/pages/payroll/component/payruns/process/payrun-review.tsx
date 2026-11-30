import Checkbox from "@/components/shared/form/checkbox";
import type { PayrollQuote } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../../common/format-money";
import { costInWallet, rateLabel } from "./process-view";

interface PayrunReviewProps {
  quote: PayrollQuote;
  authorized: boolean;
  onAuthorizedChange: (authorized: boolean) => void;
}

const listFormat = new Intl.ListFormat("en", { style: "long", type: "conjunction" });

const CheckCircleIcon = () => (
  <svg role="img" aria-label="Passed" width="16" height="16" viewBox="0 0 16 16" fill="none">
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

const WarningIcon = () => (
  <svg role="img" aria-label="Warning" width="16" height="16" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="7" stroke="#C77700" strokeWidth="1.3" />
    <path d="M8 4.5v4.2M8 11.2h.01" stroke="#C77700" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/**
 * Review page content: the API's pre-submit checks (a failed one warns, it
 * does not block), cost by pay currency and what submitting does.
 */
export const PayrunReview = ({ quote, authorized, onAuthorizedChange }: PayrunReviewProps) => {
  const { funding, checks } = quote;
  const inWallet = (amount: number) => formatMoney(amount, funding.currency, 2);
  const debit = inWallet(Number(funding.total_debit));
  const fees = inWallet(Number(funding.payout_fees) + Number(funding.fx_fees));
  const convertedCurrencies = funding.groups
    .map((group) => group.currency)
    .filter((currency) => currency !== funding.currency);

  const submissionSteps = [
    `${debit} is taken from your ${funding.currency} wallet, including ${fees} in payout and FX fees.`,
    ...(convertedCurrencies.length
      ? [`Amounts are converted to ${listFormat.format(convertedCurrencies)} at the locked rates.`]
      : []),
    "Everyone is paid as soon as you confirm the code we email you, in their own currency.",
    "You can then send payslips to your employees.",
  ];

  return (
    <>
      <article className="bg-white px-6 py-8 sm:px-10">
        <h2 className="body-sm-semibold text-[#1D1A27]">Checks</h2>
        <ul className="mt-5 space-y-4">
          {checks.map((check) => (
            <li key={check.key} className="flex items-start gap-3 body-xs text-[#363146]">
              <span className="mt-0.5 shrink-0">
                {check.passed ? <CheckCircleIcon /> : <WarningIcon />}
              </span>
              <span>
                {check.label}
                {!check.passed && check.detail && (
                  <span className="block text-[#C77700]">{check.detail}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </article>

      <article className="bg-white p-4 sm:p-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-center body-sm text-[#363146]">
            <thead>
              <tr className="border-b border-[#EEEEF4]">
                {["Currency", "People", "Local Amount", "Rate", `Cost (${funding.currency})`].map(
                  (column) => (
                    <th key={column} className="px-3 py-3 font-medium">
                      {column}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {funding.groups.map((group) => (
                <tr key={group.currency} className="border-b border-[#EEEEF4] last:border-0">
                  <td className="px-3 py-4">{group.currency}</td>
                  <td className="px-3 py-4">{group.people}</td>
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
          label={`I have reviewed the figures and authorize this payrun for ${inWallet(Number(quote.locked_totals.total_cost))}.`}
        />
      </article>
    </>
  );
};
