import { useState } from "react";
import Button from "@/components/shared/form/button";
import { monthlyPayRunSchedule, payRunSchedule } from "./data";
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
  const [biweeklySkipped, setBiweeklySkipped] = useState(false);
  const [monthlySkipped, setMonthlySkipped] = useState(false);

  return (
    <section className="space-y-6 py-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="body-md-semibold text-[#1D1A27]">Active Pay Runs</h1>
        <Button className="normal-case" onClick={onNewRun}>
          New Pay Roll Run
        </Button>
      </div>

      <div className="space-y-4">
        <ActivePayRunCard
          schedule={payRunSchedule}
          processed={processed}
          payslipSent={payslipSent}
          skipped={biweeklySkipped}
          defaultOpen
          onProcess={onProcess}
          onEdit={onEdit}
          onCancelled={onCancelled}
          onSkipped={() => setBiweeklySkipped(true)}
          onOpenCalendar={onOpenCalendar}
        />
        <ActivePayRunCard
          schedule={monthlyPayRunSchedule}
          skipped={monthlySkipped}
          onProcess={onProcess}
          onEdit={onEdit}
          onSkipped={() => setMonthlySkipped(true)}
          onOpenCalendar={onOpenCalendar}
        />
      </div>

      <div className="space-y-3">
        <h2 className="body-sm-semibold text-[#1D1A27]">Pay Runs</h2>
        <PayRunHistoryTable />
      </div>
    </section>
  );
};
