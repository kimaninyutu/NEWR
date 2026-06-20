import { useState } from "react";
import FormatCurrency from "@/components/shared/format-currency";
import type { TransactionLimits as TLimits } from "@/utils/lib/types/wallet.types";
import { LimitRow } from "@/components/common/limit-row";
import { Skeleton } from "@/components/common/skeleton";

interface TransactionLimitsProps {
  limits: TLimits | undefined;
  currency: string;
}

type Tab = "deposit" | "withdrawal";

const TransactionLimits = ({ limits, currency }: TransactionLimitsProps) => {
  const [activeTab, setActiveTab] = useState<Tab>("deposit");

  const tabClass = (tab: Tab) =>
    `px-4 py-2 body-sm font-semibold transition-colors ${
      activeTab === tab
        ? "border-b-2 border-(--color-border-button-default) text-(--color-icon-header)"
        : "text-(--color-text-caption)"
    }`;

  return (
    <div className="rounded-[4px] border border-(--color-surface-page) bg-white p-[24px] w-full md:max-w-[402px]">
      {/* Tab switcher */}
      <div className="flex justify-between items-center gap-2 border-b border-(--color-surface-disabled) mb-8">
        <button
          className={tabClass("deposit")}
          onClick={() => setActiveTab("deposit")}
        >
          Deposit
        </button>
        <button
          className={tabClass("withdrawal")}
          onClick={() => setActiveTab("withdrawal")}
        >
          Withdrawals
        </button>
      </div>

      {/* Loading state */}
      {!limits && <Skeleton number={3} height={4} width={28} />}

      {/* Limits content */}
      {limits && (
        <div className="space-y-6 my-6">
          {activeTab === "deposit" && (
            <>
              <LimitRow
                label="Daily Limit"
                total={limits.deposit_daily_limit ?? limits.daily_limit}
                used={limits.deposit_daily_used ?? limits.daily_used}
                remaining={
                  limits.deposit_daily_remaining ?? limits.daily_remaining
                }
                currency={currency}
              />
              <LimitRow
                label="Weekly Limit"
                total={limits.deposit_weekly_limit ?? limits.weekly_limit}
                used={limits.deposit_weekly_used ?? limits.weekly_used}
                remaining={
                  limits.deposit_weekly_remaining ?? limits.weekly_remaining
                }
                currency={currency}
              />
              <LimitRow
                label="Monthly Limit"
                total={limits.deposit_monthly_limit ?? limits.monthly_limit}
                used={limits.deposit_monthly_used ?? limits.monthly_used}
                remaining={
                  limits.deposit_monthly_remaining ?? limits.monthly_remaining
                }
                currency={currency}
              />
            </>
          )}

          {activeTab === "withdrawal" && (
            <>
              <LimitRow
                label="Daily Limit"
                total={limits.daily_limit}
                used={limits.daily_used}
                remaining={limits.daily_remaining}
                currency={currency}
              />
              <LimitRow
                label="Weekly Limit"
                total={limits.weekly_limit}
                used={limits.weekly_used}
                remaining={limits.weekly_remaining}
                currency={currency}
              />
              <LimitRow
                label="Monthly Limit"
                total={limits.monthly_limit}
                used={limits.monthly_used}
                remaining={limits.monthly_remaining}
                currency={currency}
              />

              {/* Min / Max per transaction */}
              {Number(limits.min_transaction_amount) > 0 ||
                (Number(limits.max_transaction_amount) > 0 && (
                  <>
                    <div className="pt-4 border-t border-[#EEEEF4] flex justify-between items-center">
                      <p className="body-xs text-[#363146] opacity-60">
                        Min per transaction
                      </p>
                      <p className="body-xs font-semibold text-[#363146]">
                        <FormatCurrency
                          amount={Number(limits.min_transaction_amount)}
                          code={currency}
                        />
                      </p>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="body-xs text-[#363146] opacity-60">
                        Max per transaction
                      </p>
                      <p className="body-xs font-semibold text-[#363146]">
                        <FormatCurrency
                          amount={Number(limits.max_transaction_amount)}
                          code={currency}
                        />
                      </p>
                    </div>
                  </>
                ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default TransactionLimits;
