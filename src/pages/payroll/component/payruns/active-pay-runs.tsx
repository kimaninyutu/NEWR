import { useState } from "react";
import Button from "@/components/shared/form/button";
import { payRunSchedule } from "./data";
import { ActivePayRunCard } from "./components/active-pay-run-card";
import { PayRunHistoryTable } from "./components/pay-run-history-table";

interface ActivePayRunsProps {
  processed: boolean;
  payslipSent?: boolean;
  onNewRun: () => void;
  onProcess: () => void;
  onEdit: () => void;
  onCancelled: () => void;
  onOpenCalendar?: () => void;
}

export const ActivePayRuns = ({
  processed,
  payslipSent = false,
  onNewRun,
  onProcess,
  onEdit,
  onCancelled,
  onOpenCalendar,
}: ActivePayRunsProps) => {
  const [skipped, setSkipped] = useState(false);

  return (
    <section className="space-y-6 py-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="body-md-semibold text-[#1D1A27]">Active Pay Runs</h1>
        <Button size="SMALL" className="normal-case" onClick={onNewRun}>
          New Pay Run
        </Button>
      </div>

      <ActivePayRunCard
        schedule={payRunSchedule}
        processed={processed}
        payslipSent={payslipSent}
        skipped={skipped}
        defaultOpen
        onProcess={onProcess}
        onEdit={onEdit}
        onCancelled={onCancelled}
        onSkipped={() => setSkipped(true)}
        onOpenCalendar={onOpenCalendar}
      />

      <PayRunHistoryTable />
    </section>
  );
};
