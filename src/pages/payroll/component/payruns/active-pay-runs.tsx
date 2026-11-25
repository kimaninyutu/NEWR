import { useState } from "react";
import Button from "@/components/shared/form/button";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { ActivePayRunCard } from "./components/active-pay-run-card";
import { PayRunHistoryTable } from "./components/pay-run-history-table";
import { toRunStats, toScheduleSummary } from "./schedule-view";

interface ActivePayRunsProps {
  schedules: PayrollSchedule[];
  processed: boolean;
  payslipSent?: boolean;
  onNewRun: () => void;
  onProcess: () => void;
  onEdit: (scheduleId: string) => void;
  onCancelled: () => void;
  onOpenCalendar: (scheduleId: string) => void;
}

export const ActivePayRuns = ({
  schedules,
  processed,
  payslipSent = false,
  onNewRun,
  onProcess,
  onEdit,
  onCancelled,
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
          schedule={toScheduleSummary(schedule)}
          stats={schedule.next_run && toRunStats(schedule.next_run.totals)}
          currency={schedule.next_run?.currency ?? schedule.currency ?? ""}
          processed={processed}
          payslipSent={payslipSent}
          skipped={skippedIds.includes(schedule.schedule_id)}
          defaultOpen={index === 0}
          onProcess={onProcess}
          onEdit={() => onEdit(schedule.schedule_id)}
          onCancelled={onCancelled}
          onSkipped={() => setSkippedIds((ids) => [...ids, schedule.schedule_id])}
          onOpenCalendar={() => onOpenCalendar(schedule.schedule_id)}
        />
      ))}

      <PayRunHistoryTable />
    </section>
  );
};
