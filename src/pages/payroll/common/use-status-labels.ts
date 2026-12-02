import type { SelectOption } from "@/components/shared/form/select";
import type { PayrollMetadata } from "@/utils/lib/types/payroll.types";
import { metadataOptions } from "./metadata-options";
import { usePayrollRead } from "./use-payroll-read";

/** "partially_failed" as "Partially failed": shown until the metadata names it. */
const spelledOut = (status: string) => {
  const words = status.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** A status's name from the metadata's options, else the status spelled out. */
export const statusLabel = (options: SelectOption[], status: string) =>
  options.find(({ value }) => value === status)?.label ?? spelledOut(status);

/**
 * Run or payout statuses as the payroll metadata names them: the status
 * filter's options, and the name to show for a row's status.
 */
export function useStatusLabels(list: "run_statuses" | "payment_statuses") {
  const metadata = usePayrollRead<PayrollMetadata>("metadata");
  const options = metadataOptions(metadata.data?.[list]);
  return { options, label: (status: string) => statusLabel(options, status) };
}
