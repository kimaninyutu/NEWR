import { format } from "date-fns";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import {
  monthlyStartOptions,
  payPeriodStartDayOptions,
  scheduleFrequencyOptions,
} from "../data";
import {
  PAY_DELAY_DAYS,
  defaultPeriodStartsOn,
  fundingDeadline,
  upcomingPeriods,
  type ScheduleFrequency,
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
    <p className="border-t border-[#E6E5F5] px-4 py-3 text-center">
      Wallet needs to be funded by {format(fundingDeadline(periods[0].payDate), "MMM d")} for
      first payrun
    </p>
  </div>
);

/**
 * Schedule name, frequency and first pay period, plus the derived period end,
 * payment date and a preview of upcoming periods. Used by the setup wizard and
 * the "Create Payrun Schedule" modal.
 */
export const ScheduleFields = ({ values, onChange }: ScheduleFieldsProps) => {
  const periods = upcomingPeriods(values, PREVIEW_PERIODS);
  const [firstPeriod] = periods;
  const isMonthly = values.frequency === "Monthly";

  const setField = <K extends keyof ScheduleValues>(field: K, value: ScheduleValues[K]) =>
    onChange({ ...values, [field]: value });

  const changeFrequency = (frequency: ScheduleFrequency) =>
    onChange({ ...values, frequency, periodStartsOn: defaultPeriodStartsOn(frequency) });

  return (
    <div className="space-y-6">
      <Input
        name="scheduleName"
        label="Schedule Name"
        optional
        placeholder="Bi- Weekly Schedule"
        value={values.name}
        onChange={(event) => setField("name", event.target.value)}
      />
      <Select
        name="frequency"
        label="Payrun Frequency"
        optional
        options={scheduleFrequencyOptions}
        helperText="Employees sharing this pay frequency will be grouped together for payroll processing"
        value={values.frequency}
        onChange={(event) => changeFrequency(event.target.value as ScheduleFrequency)}
      />
      <Select
        name="periodStartsOn"
        label={isMonthly ? "Monthly period starts" : "Pay Period Start"}
        optional
        options={isMonthly ? monthlyStartOptions : payPeriodStartDayOptions}
        value={values.periodStartsOn}
        onChange={(event) => setField("periodStartsOn", event.target.value)}
      />
      <Input
        name="periodStart"
        label="Pay Period Start"
        type="date"
        optional
        value={values.periodStart}
        onChange={(event) => setField("periodStart", event.target.value)}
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
        optional
        disabled
        helperText={`Pays ${PAY_DELAY_DAYS} days after period end.`}
        value={firstPeriod ? format(firstPeriod.payDate, "d/MM/yyyy") : ""}
      />
      {firstPeriod && <SchedulePreview periods={periods} />}
    </div>
  );
};
