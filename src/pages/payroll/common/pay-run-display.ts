import { format, parseISO } from "date-fns";
import type { PayrollRunStatus, PayrollRunSummary } from "@/utils/lib/types/payroll.types";

/** Every run status, in the order the status filters list them. */
export const RUN_STATUSES: PayrollRunStatus[] = [
  "scheduled",
  "processing",
  "processed",
  "partially_failed",
  "completed",
  "skipped",
  "cancelled",
];

const STATUS_LABELS: Record<PayrollRunStatus, string> = {
  scheduled: "Pending",
  processing: "Processing",
  processed: "Processed",
  partially_failed: "Partially failed",
  completed: "Completed",
  skipped: "Skipped",
  cancelled: "Cancelled",
};

const STATUS_COLORS: Record<PayrollRunStatus, string> = {
  scheduled: "text-[#F58A07]",
  processing: "text-[#3C329D]",
  processed: "text-[#3C329D]",
  partially_failed: "text-[#E34343]",
  completed: "text-[#078900]",
  skipped: "text-[#514A68]",
  cancelled: "text-[#E34343]",
};

export const runStatusLabel = (status: PayrollRunStatus) => STATUS_LABELS[status];

export const runStatusColor = (status: PayrollRunStatus) => STATUS_COLORS[status];

/** "28/02/27", as the pay run tables show dates. */
export const shortDate = (value: string) => format(parseISO(value), "dd/MM/yy");

/** "01/02/27 - 28/02/27". */
export const runCycle = (run: Pick<PayrollRunSummary, "period_start" | "period_end">) =>
  `${shortDate(run.period_start)} - ${shortDate(run.period_end)}`;
