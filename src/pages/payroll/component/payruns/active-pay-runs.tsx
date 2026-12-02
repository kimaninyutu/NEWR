import { useState } from "react";
import Button from "@/components/shared/form/button";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { ActivePayRunCard } from "./components/active-pay-run-card";
import { ActivePayRunCardShimmer } from "./components/active-pay-run-card-shimmer";
import { PayRunHistoryTable } from "./components/pay-run-history-table";
import { displayDate, toRunStats, toScheduleSummary } from "./schedule-view";

interface ActivePayRunsProps {
  /** Undefined while they load: a card shimmers in their place. */
  schedules: PayrollSchedule[] | undefined;
  onNewRun: () => void;
  onProcess: (scheduleId: string) => void;
  onEdit: (scheduleId: string) => void;
  /** A run was skipped, cancelled, reopened or adjusted: re-read the schedules and their next runs. */
  onRunChanged: () => void;
  onOpenCalendar: (scheduleId: string) => void;
}

export const ActivePayRuns = ({
  schedules,
  onNewRun,
  onProcess,
  onEdit,
  onRunChanged,
  onOpenCalendar,
}: ActivePayRunsProps) => {
  // A skip, cancel, reopen or adjustment moves the schedules on and changes the history:
  // re-read the schedules and the history, keeping the history's search, filter and page.
  const [historyRevision, setHistoryRevision] = useState(0);
  const runChanged = () => {
    onRunChanged();
    setHistoryRevision((revision) => revision + 1);
  };

  return (
    <section className="space-y-6 py-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="body-md-semibold text-[#1D1A27]">Active Pay Runs</h1>
        <Button size="SMALL" className="normal-case" onClick={onNewRun}>
          New Pay Run
        </Button>
      </div>

      {!schedules && <ActivePayRunCardShimmer />}
      {schedules?.map((schedule, index) => (
        <ActivePayRunCard
          key={schedule.schedule_id}
          scheduleId={schedule.schedule_id}
          schedule={toScheduleSummary(schedule)}
          stats={schedule.next_run && toRunStats(schedule.next_run.totals)}
          currency={schedule.next_run?.currency ?? schedule.currency ?? ""}
          run={
            schedule.next_run && {
              runId: schedule.next_run.run_id,
              cutOffDate: displayDate(schedule.next_run.cut_off_date),
            }
          }
          defaultOpen={index === 0}
          onProcess={() => onProcess(schedule.schedule_id)}
          onEdit={() => onEdit(schedule.schedule_id)}
          onRunChanged={runChanged}
          onOpenCalendar={() => onOpenCalendar(schedule.schedule_id)}
        />
      ))}

      <PayRunHistoryTable revision={historyRevision} onRunChanged={runChanged} />
    </section>
  );
};
