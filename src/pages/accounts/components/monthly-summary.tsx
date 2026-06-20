import { useState } from "react";
import type { WalletStats } from "@/utils/lib/types/wallet.types";
import { Skeleton } from "@/components/common/skeleton";

interface MonthlySummaryProps {
  stats: WalletStats | null;
  isLoading?: boolean;
  onPeriodChange?: (period: string) => void;
}

const StatRow = ({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) => (
  <div className="flex items-center justify-between">
    <span className="body-xs font-medium text-(--color-text-body)">
      {label}
    </span>
    <hr className="flex-1 mx-6 border border-dashed border-(--color-surface-page)" />
    <span className="font-semibold body-lg text-(--color-text-heading)">
      {value ?? "—"}
    </span>
  </div>
);

const MonthlySummary = ({
  stats,
  isLoading,
  onPeriodChange,
}: MonthlySummaryProps) => {
  const [period, setPeriod] = useState(stats?.period ?? "this_month");

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPeriod(e.target.value);
    onPeriodChange?.(e.target.value);
  };

  return (
    <div className="rounded-sm border border-(--color-surface-page) bg-white gap-6 p-5 h-full">
      {/* Header */}
      <div className="mt-4 space-y-3 flex justify-between items-center">
        <p className="body-sm font-semibold text-(--color-text-body)">
          Monthly Summary
        </p>

        {isLoading && !stats ? (
          <div className="w-[108px] h-[28px] rounded-[4px] bg-(--color-surface-page) animate-pulse" />
        ) : (
          <select
            value={period}
            onChange={handleChange}
            disabled={isLoading}
            className="h-[28px] rounded-[4px] bg-(--color-surface-page) px-2 body-xs font-medium text-(--color-text-body) border-none outline-none cursor-pointer disabled:opacity-50"
          >
            <option value="">Select Period</option>
            {stats?.period_options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Stats */}
      {isLoading ? (
        <Skeleton number={4} height={4} width={28} />
      ) : (
        <div className="mt-4 space-y-3">
          <StatRow
            label="Total Transactions"
            value={stats?.total_transactions ?? "—"}
          />
          <StatRow label="Pending" value={stats?.pending ?? "—"} />
          <StatRow label="Completed" value={stats?.completed ?? "—"} />
          <StatRow label="Failed" value={stats?.failed ?? "—"} />
        </div>
      )}
    </div>
  );
};

export default MonthlySummary;
