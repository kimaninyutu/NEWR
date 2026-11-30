import { useEffect, useState } from "react";
import { ReadError } from "@/components/shared/read-error";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { PayrollLoading } from "../../common/payroll-loading";
import { usePayrollRead } from "../../common/use-payroll-read";
import { PayrollSummaryCards } from "./payroll-summary-cards";
import { RecentPayRuns } from "./recent-pay-runs";
import { UpcomingPayDays } from "./upcoming-pay-days";
import { UpcomingPayRun } from "./upcoming-pay-run";

interface PayrollOverviewProps {
  /** The payroll settings' wallet currency. */
  mainCurrency: string | null;
  onOpenPayRuns: () => void;
}

const MINUTE = 60_000;

/** The current time, updated every minute for the cut-off countdown. */
const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), MINUTE);
    return () => clearInterval(timer);
  }, []);
  return now;
};

/**
 * The Payroll landing tab. There is no overview endpoint: it is built from the
 * schedules, the pay run history, the reports summary and the hires' counts.
 */
export const PayrollOverview = ({ mainCurrency, onOpenPayRuns }: PayrollOverviewProps) => {
  const now = useNow();
  const schedules = usePayrollRead<{ schedules: PayrollSchedule[] }>("schedules");

  if (schedules.error) return <ReadError error={schedules.error} onRetry={schedules.reload} />;
  if (!schedules.data) return <PayrollLoading label="Loading payroll overview" />;
  const list = schedules.data.schedules;

  return (
    <div className="space-y-4 pt-5">
      <PayrollSummaryCards mainCurrency={mainCurrency} schedules={list} now={now} />
      <UpcomingPayRun schedules={list} now={now} onOpenPayRuns={onOpenPayRuns} />
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
        <RecentPayRuns onViewAll={onOpenPayRuns} />
        <UpcomingPayDays schedules={list} onOpenPayRuns={onOpenPayRuns} />
      </section>
    </div>
  );
};
