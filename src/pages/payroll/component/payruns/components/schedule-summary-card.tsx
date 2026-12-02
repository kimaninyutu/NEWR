import type { ReactNode } from "react";
import type { PayRunSchedule } from "../data";

interface ScheduleSummaryCardProps {
  schedule: PayRunSchedule;
  /** Replaces the status badge, e.g. an "Edit Schedule" button. */
  action?: ReactNode;
}

const SummaryItem = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-1">
    <p className="font-medium text-(--color-text-body)">{label}</p>
    <p className="mt-2 text-xs text-(--color-text-caption)">{value}</p>
  </div>
);

export const ScheduleSummaryCard = ({ schedule, action }: ScheduleSummaryCardProps) => (
  <div className="flex justify-between items-center rounded gap-4 border border-[#756CD6] px-3 py-3 body-xs text-[#363146] ">
    <SummaryItem
      label={schedule.name}
      value={`${schedule.employeeCount} Employees`}
    />
    <SummaryItem label="Frequency" value={schedule.frequency} />
    <SummaryItem label="Payment Period" value={schedule.paymentPeriod} />
    <SummaryItem label="Pay Date" value={schedule.payDate} />
    {action ?? (
      <p className="h-fit rounded bg-[#D6F5D3] px-1 py-0.5 text-[10px] text-[#078900]">
        {schedule.status}
      </p>
    )}
  </div>
);
