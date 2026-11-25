import { LimitRow } from "@/components/common/limit-row";
import { CurrencyIcon } from "@/components/shared/currency-info";
import { CURRENCY_NAMES } from "@/utils/constants/currency-names";

interface WalletLimit {
  currency: string;
  daily_limit: number;
  daily_used: number;
  weekly_limit: number;
  weekly_used: number;
  monthly_limit: number;
  monthly_used: number;
}

const MOCK_LIMITS: WalletLimit[] = [
  {
    currency: "USD",
    daily_limit: 5000,
    daily_used: 1200,
    weekly_limit: 20000,
    weekly_used: 4800,
    monthly_limit: 60000,
    monthly_used: 15300,
  },
  {
    currency: "CAD",
    daily_limit: 5000,
    daily_used: 500,
    weekly_limit: 20000,
    weekly_used: 2000,
    monthly_limit: 60000,
    monthly_used: 6000,
  },
];

const TransactionLimitsTab = () => {
  return (
    <div className="w-full space-y-4 p-6 bg-white">
      <div className="p-6">
        <h3 className="body-md font-semibold text-(--color-text-heading)">
          Transaction Limits
        </h3>
        <p className="body-xs text-(--color-text-caption) mt-1">
          Limits reset automatically and scale as your account is verified further.
        </p>
      </div>

      <div className="px-6 pb-6 space-y-8">
        {MOCK_LIMITS.map((limit) => (
          <div
            key={limit.currency}
            className="border border-[#EEEEF4] rounded-lg p-5 space-y-6">
            <div className="flex items-center gap-2">
              <CurrencyIcon currency={limit.currency} />
              <p className="body-sm-semibold text-(--color-text-heading)">
                {CURRENCY_NAMES[limit.currency] ?? limit.currency}
              </p>
            </div>

            <LimitRow
              label="Daily Limit"
              total={limit.daily_limit}
              used={limit.daily_used}
              remaining={limit.daily_limit - limit.daily_used}
              currency={limit.currency}
            />
            <LimitRow
              label="Weekly Limit"
              total={limit.weekly_limit}
              used={limit.weekly_used}
              remaining={limit.weekly_limit - limit.weekly_used}
              currency={limit.currency}
            />
            <LimitRow
              label="Monthly Limit"
              total={limit.monthly_limit}
              used={limit.monthly_used}
              remaining={limit.monthly_limit - limit.monthly_used}
              currency={limit.currency}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransactionLimitsTab;
