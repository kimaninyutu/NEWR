import { useState } from "react";
import Button from "@/components/shared/form/button";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { ActivePayRunCard } from "./components/active-pay-run-card";
import { PayRunHistoryTable } from "./components/pay-run-history-table";
import { toRunStats, toScheduleSummary } from "./schedule-view";

interface ActivePayRunsProps {
  schedules: PayrollSchedule[];
  onNewRun: () => void;
  onProcess: (scheduleId: string) => void;
  onEdit: (scheduleId: string) => void;
  onOpenCalendar: (scheduleId: string) => void;
}

export const ActivePayRuns = ({
  schedules,
  onNewRun,
  onProcess,
  onEdit,
  onOpenCalendar,
}: ActivePayRunsProps) => {
  // Skipping is not connected to the API yet (next slice).
  const [skippedIds, setSkippedIds] = useState<string[]>([]);

  return (
    <section className="space-y-6 py-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="body-md-semibold text-[#1D1A27]">Active Pay Runs</h1>
        <Button className="normal-case" onClick={onNewRun}>
          New Pay Run
        </Button>
      </div>

      {schedules.map((schedule, index) => (
        <ActivePayRunCard
          key={schedule.schedule_id}
          scheduleId={schedule.schedule_id}
          schedule={toScheduleSummary(schedule)}
          stats={schedule.next_run && toRunStats(schedule.next_run.totals)}
          currency={schedule.next_run?.currency ?? schedule.currency ?? ""}
          skipped={skippedIds.includes(schedule.schedule_id)}
          defaultOpen={index === 0}
          onProcess={() => onProcess(schedule.schedule_id)}
          onEdit={() => onEdit(schedule.schedule_id)}
          onSkipped={() => setSkippedIds((ids) => [...ids, schedule.schedule_id])}
          onOpenCalendar={() => onOpenCalendar(schedule.schedule_id)}
        />
      ))}

      <PayRunHistoryTable />
    </section>
  );
};
