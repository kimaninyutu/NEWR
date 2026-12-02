import CardWrapper, {
  type StatCardConfig,
} from "@/components/common/card-wrapper";
import { USDIcon, UserIcon } from "@/components/shared/icons";
import type { DashboardSummary } from "@/utils/lib/types/dashboard.types";
import {
  formatDashboardChange,
  formatDashboardMoney,
  formatDaysUntil,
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

  // Shown only while the business has an upcoming pay run.
  if (summary?.next_payroll_run) {
    const payroll = summary.next_payroll_run;
    const employeeLabel = payroll.employee_count === 1 ? "employee" : "employees";

    cards.push({
      title: "Next Payroll Run",
      value: formatDaysUntil(payroll.pay_date),
      subtitle: `${formatDashboardMoney(payroll.total_cost, payroll.currency, true)} · ${payroll.employee_count} ${employeeLabel}`,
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
