import CardWrapper, {
  type StatCardConfig,
} from "@/components/common/card-wrapper";
import { USDIcon, UserIcon } from "@/components/shared/icons";
import type { DashboardSummary } from "@/utils/lib/types/dashboard.types";
import {
  formatDashboardChange,
  formatDashboardMoney,
  formatDashboardPeriod,
  getChangeType,
} from "../dashboard-formatters";

interface DashboardStatsProps {
  summary?: DashboardSummary;
  loading: boolean;
}

const DashboardStats = ({ summary, loading }: DashboardStatsProps) => {
  const cards: StatCardConfig[] = [
    {
      title: "Total Balance",
      value: summary
        ? formatDashboardMoney(
            summary.total_balance.amount,
            summary.total_balance.currency,
            true,
          )
        : "—",
      subtitle: "Across all accounts",
      icon: <USDIcon />,
      bottomText: formatDashboardChange(
        summary?.total_balance.change_percentage,
      ),
      bottomTextType: getChangeType(
        summary?.total_balance.change_percentage,
      ),
    },
    {
      title: "Monthly Revenue",
      value: summary
        ? formatDashboardMoney(
            summary.monthly_revenue.amount,
            summary.monthly_revenue.currency,
          )
        : "—",
      subtitle: summary
        ? formatDashboardPeriod(summary.monthly_revenue.period)
        : "—",
      icon: <USDIcon />,
      bottomText: formatDashboardChange(
        summary?.monthly_revenue.change_percentage,
      ),
      bottomTextType: getChangeType(
        summary?.monthly_revenue.change_percentage,
      ),
    },
    {
      title: "Outstanding Invoice",
      value: summary
        ? formatDashboardMoney(
            summary.outstanding_invoices.amount,
            summary.outstanding_invoices.currency,
          )
        : "—",
      subtitle: summary
        ? `${summary.outstanding_invoices.invoice_count} invoices · ${summary.outstanding_invoices.overdue_count} overdue`
        : "—",
      icon: <USDIcon />,
      bottomText: formatDashboardChange(
        summary?.outstanding_invoices.change_percentage,
      ),
      bottomTextType: getChangeType(
        summary?.outstanding_invoices.change_percentage,
      ),
    },
  ];

  // TODO(backend): this card remains hidden until next_payroll_run is returned.
  if (summary?.next_payroll_run) {
    const payroll = summary.next_payroll_run;
    const employeeLabel = payroll.employee_count === 1 ? "employee" : "employees";
    const dayLabel = payroll.days_until_run === 1 ? "Day" : "Days";

    cards.push({
      title: "Next Payroll Run",
      value: `${payroll.days_until_run} ${dayLabel}`,
      subtitle: `${formatDashboardMoney(payroll.amount.amount, payroll.amount.currency, true)} · ${payroll.employee_count} ${employeeLabel}`,
      icon: <UserIcon />,
      bottomTextType: "neutral",
    });
  }

  return (
    <div>
      <CardWrapper cards={cards} loading={loading} gridCols="grid-cols-1" />
    </div>
  );
};

export default DashboardStats;
