import { PayrollSummaryCards } from "./payroll-summary-cards";
import { RecentPayRuns } from "./recent-pay-runs";
import { UpcomingPayDays } from "./upcoming-pay-days";
import { UpcomingPayRun } from "./upcoming-pay-run";

interface PayrollOverviewProps {
  onOpenPayRuns: () => void;
}

export const PayrollOverview = ({ onOpenPayRuns }: PayrollOverviewProps) => (
  <div className="space-y-4 pt-5">
    <PayrollSummaryCards />
    <UpcomingPayRun />
    <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
      <RecentPayRuns />
      <UpcomingPayDays onOpenPayRuns={onOpenPayRuns} />
    </section>
  </div>
);
