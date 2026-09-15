import type { DashboardMonthlyStats as MonthlyStats } from "@/utils/lib/types/dashboard.types";
import { formatDashboardMoney } from "../dashboard-formatters";

interface DashboardMonthlyStatsProps {
  stats?: MonthlyStats;
  loading: boolean;
}

const DashboardMonthlyStats = ({
  stats,
  loading,
}: DashboardMonthlyStatsProps) => {
  const monthlyStats = [
    { id: "deposits", title: "Deposits", total: stats?.deposits },
    { id: "withdrawals", title: "Withdrawals", total: stats?.withdrawals },
    { id: "exchanges", title: "Exchange", total: stats?.exchanges },
  ];

  return (
    <div className="flex flex-col gap-4 w-full md:w-[393px] h-fit md:h-[272px] rounded bg-white p-6">
      <p className="text-(--color-text-body) body-md font-semibold mb-3">
        Monthly Stats
      </p>

      <div className="flex flex-col gap-4">
        {monthlyStats.map((stat) => (
          <div
            key={stat.id}
            className="flex items-center justify-between gap-4">
            <p className="text-(--color-text-body) body-md font-medium">
              {stat.title}
            </p>
            <span className="border border-[#EEEEF4] border-dashed w-full" />
            {loading ? (
              <span className="h-6 w-20 rounded bg-[#EEEEF4] animate-pulse shrink-0" />
            ) : (
              <p className="text-(--color-text-body) heading-sm font-semibold whitespace-nowrap">
                {stat.total
                  ? formatDashboardMoney(
                      stat.total.amount,
                      stat.total.currency,
                    )
                  : "—"}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardMonthlyStats;
