import type { ReactNode } from "react";
import { format } from "date-fns";
import { useBusinessRead } from "@/api/hooks/use-business-read";
import { businessApi } from "@/api/services/business-api.service";
import type { HiresCounts } from "@/utils/lib/types/hiring.types";
import type { PayrollReportsSummary, PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { formatMoney } from "../../common/format-money";
import { LoadingStatus, StatCardShimmer } from "../../common/shimmer";
import { usePayrollRead } from "../../common/use-payroll-read";
import { MinusIcon, PeopleIcon, WalletIcon } from "./icons";
import { inMainCurrency, monthKey, monthTotals, type MonthTotal } from "./overview-view";

interface SummaryCardProps {
  label: string;
  icon: ReactNode;
  value: string;
  /** The same figure in the month's other currencies. */
  others?: string[];
  detail: string;
  /** The whole card shimmers until its data is in. */
  loading: boolean;
}

const SummaryCard = ({ label, icon, value, others = [], detail, loading }: SummaryCardProps) => {
  if (loading) return <StatCardShimmer />;
  return (
    <article className="min-h-[120px] border border-[#EEEEF4] bg-white px-4 py-3 space-y-3">
      <div className="flex items-center gap-1.5 body text-[#363146]">
        {icon}
        {label}
      </div>
      <div>
        <p className="mt-2 h5 text-[#3C329D]">{value}</p>
        {others.map((other) => (
          <p key={other} className="body-xs text-[#514A68]">
            {other}
          </p>
        ))}
      </div>
      <p className="mt-1 body font-normal text-[#514A68]">{detail}</p>
    </article>
  );
};

const money = (amount: number, currency: string) => formatMoney(amount, currency, 2);

interface PayrollSummaryCardsProps {
  /** The payroll settings' wallet currency. */
  mainCurrency: string | null;
  /** Undefined while the schedules load. */
  schedules: PayrollSchedule[] | undefined;
  now: Date;
}

/**
 * This month's payroll from the reports summary, in the business's main
 * wallet currency with the others listed below.
 */
export const PayrollSummaryCards = ({ mainCurrency, schedules, now }: PayrollSummaryCardsProps) => {
  const year = now.getFullYear();
  const report = usePayrollRead<PayrollReportsSummary>("reports/summary", { year });
  const hires = useBusinessRead<{ counts: HiresCounts }>(businessApi.read, "hires", { limit: 1 });

  const reportLoading = report.loading;
  const current = monthTotals(report.data?.months ?? [], monthKey(now));
  // "—" until the report arrives, rather than a zero that isn't known yet.
  const { main, others } =
    report.data && mainCurrency
      ? inMainCurrency(current, mainCurrency)
      : { main: null, others: current };
  const runs = current.reduce((sum, total) => sum + total.runs, 0);
  const runsLabel = `${runs} pay ${runs === 1 ? "run" : "runs"}`;
  const onSchedules = schedules?.reduce((sum, schedule) => sum + schedule.employee_count, 0);

  const figure = (pick: (total: MonthTotal) => number) => ({
    value: main ? money(pick(main), main.currency) : "—",
    others: others.map((total) => `+ ${money(pick(total), total.currency)} ${total.currency}`),
  });

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {(reportLoading || hires.loading) && (
        <LoadingStatus label="Loading payroll summary" />
      )}
      <SummaryCard
        label="Current Period"
        icon={<WalletIcon />}
        value={format(now, "MMMM yyyy")}
        loading={reportLoading}
        detail={
          !runs ? "No pay runs yet" : main ? `${runsLabel} · ${money(main.totalCost, main.currency)}` : runsLabel
        }
      />
      <SummaryCard
        label="Active Workforce"
        icon={<PeopleIcon />}
        loading={hires.loading || onSchedules === undefined}
        value={hires.data ? String(hires.data.counts.active) : "—"}
        detail={`${onSchedules} on pay schedules`}
      />
      <SummaryCard
        label="Total Deduction"
        icon={<MinusIcon />}
        loading={reportLoading}
        detail="Benefits • Tax • Deductions"
        {...figure((total) => total.deductions)}
      />
      <SummaryCard
        label="Total Net Pay"
        icon={<WalletIcon />}
        loading={reportLoading}
        detail="Amount to disburse"
        {...figure((total) => total.net)}
      />
    </section>
  );
};
