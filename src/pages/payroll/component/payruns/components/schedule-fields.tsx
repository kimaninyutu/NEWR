import { format } from "date-fns";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { ReadError } from "@/components/shared/read-error";
import type { PayrollFrequency, PayrollMetadata } from "@/utils/lib/types/payroll.types";
import { metadataOptions } from "../../../common/metadata-options";
import { usePayrollRead } from "../../../common/use-payroll-read";
import {
  scheduleProblem,
  upcomingPeriods,
  withScheduleChange,
  type SchedulePeriod,
  type ScheduleValues,
} from "../schedule";

interface ScheduleFieldsProps {
  values: ScheduleValues;
  onChange: (values: ScheduleValues) => void;
}

const PREVIEW_PERIODS = 3;

const SchedulePreview = ({ periods }: { periods: SchedulePeriod[] }) => (
  <div className="overflow-hidden rounded-lg bg-[#F5F5FF] body-xs text-[#363146]">
    <p className="p-4 body-sm-semibold text-[#1D1A27]">Preview</p>
    {periods.map((period) => (
      <div
        key={period.start.toISOString()}
        className="grid grid-cols-2 border-t border-[#E6E5F5] p-4">
        <span>
          {format(period.start, "MMM d")} to {format(period.end, "MMM d")}
        </span>
        <span className="text-center">Paid {format(period.payDate, "MMM d")}</span>
      </div>
    ))}
  </div>
);

/**
 * Schedule name, frequency (as the API lists them), first pay period and its
 * pay date, plus the derived period end and a preview of upcoming periods.
 * Used by the setup wizard and the "Create Payrun Schedule" modal.
 */
export const ScheduleFields = ({ values, onChange }: ScheduleFieldsProps) => {
  const metadata = usePayrollRead<PayrollMetadata>("metadata");
  const periods = upcomingPeriods(values, PREVIEW_PERIODS);
  const [firstPeriod] = periods;
  const problem = scheduleProblem(values);
  const periodProblem = problem?.field === "periodStart" ? problem.message : undefined;
  const payDateProblem = problem?.field === "payDate" ? problem.message : undefined;

  const change = (update: Partial<ScheduleValues>) => onChange(withScheduleChange(values, update));

  return (
    <div className="space-y-6">
      <Input
        name="scheduleName"
        label="Schedule Name"
        optional
        placeholder="Bi- Weekly Schedule"
        value={values.name}
        onChange={(event) => change({ name: event.target.value })}
      />
      {metadata.error ? (
        <ReadError error={metadata.error} onRetry={metadata.reload} />
      ) : (
        <Select
          name="frequency"
          label="Payrun Frequency"
          optional
          disabled={!metadata.data}
          options={metadataOptions(metadata.data?.frequencies)}
          helperText="Employees sharing this pay frequency will be grouped together for payroll processing"
          value={values.frequency}
          onChange={(event) => change({ frequency: event.target.value as PayrollFrequency })}
        />
      )}
      <Input
        name="periodStart"
        label="Pay Period Start"
        type="date"
        optional
        errorMessage={periodProblem}
        value={values.periodStart}
        onChange={(event) => change({ periodStart: event.target.value })}
      />
      <Input
        name="periodEnd"
        label="Pay Period End"
        optional
        disabled
        helperText="Auto- filled from frequency."
        value={firstPeriod ? format(firstPeriod.end, "d/MM/yyyy") : ""}
      />
      <Input
        name="paymentDate"
        label="Payment Date"
        type="date"
        optional
        errorMessage={payDateProblem}
        helperText="Later pay dates keep the same number of days after their period ends."
        value={values.payDate}
        onChange={(event) => change({ payDate: event.target.value })}
      />
      {firstPeriod && <SchedulePreview periods={periods} />}
    </div>
  );
};
