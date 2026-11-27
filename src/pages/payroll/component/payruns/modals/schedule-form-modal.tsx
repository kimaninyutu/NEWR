import { useState } from "react";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { useModal } from "@/utils/hooks/useModal";
import type {
  PayrollFrequency,
  PayrollSchedule,
  UpdateScheduleRequest,
} from "@/utils/lib/types/payroll.types";
import { ModalShell } from "../../../common/modal-shell";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { displayDate, frequencyLabel } from "../schedule-view";

interface ScheduleFormModalProps {
  schedule: PayrollSchedule;
  /** Called after the schedule is saved. */
  onSaved: () => void;
}

interface ScheduleFormValues {
  name: string;
  frequency: PayrollFrequency;
  paymentGroup: string;
  startDay: string;
  taxYear: string;
  firstPeriodStart: string;
  firstPayDate: string;
}

const FREQUENCIES: PayrollFrequency[] = [
  "weekly",
  "biweekly",
  "semimonthly",
  "monthly",
];
const frequencyOptions = FREQUENCIES.map((value) => ({
  value,
  label: frequencyLabel(value),
}));

const WEEKDAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
const weekdayOptions = WEEKDAYS.map((value) => ({
  value,
  label: value[0].toUpperCase() + value.slice(1),
}));

const taxYearOptions = (year: number) =>
  [year - 1, year, year + 1].map((value) => ({
    value: String(value),
    label: String(value),
  }));

/** Only weekly and bi-weekly schedules start their periods on a weekday. */
const hasStartDay = (frequency: PayrollFrequency) =>
  frequency === "weekly" || frequency === "biweekly";

const valuesFrom = (schedule: PayrollSchedule): ScheduleFormValues => ({
  name: schedule.name,
  frequency: schedule.frequency,
  paymentGroup: schedule.payment_group ?? "",
  startDay: schedule.pay_period_start_day ?? "",
  taxYear: String(schedule.tax_year),
  firstPeriodStart: schedule.first_period_start,
  firstPayDate: schedule.first_pay_date,
});

/** A weekly or bi-weekly schedule needs the weekday its periods start on. */
const isComplete = (values: ScheduleFormValues) =>
  values.name.trim() !== "" && (!hasStartDay(values.frequency) || values.startDay !== "");

/**
 * Only what changed: frequency and the first period can no longer change once
 * a run was processed or skipped, so untouched fields must not be sent. The
 * start day goes with any change to a weekday-based frequency.
 */
const scheduleChanges = (
  schedule: PayrollSchedule,
  values: ScheduleFormValues,
): UpdateScheduleRequest => {
  const before = valuesFrom(schedule);
  const changed = (field: keyof ScheduleFormValues) =>
    values[field] !== before[field];
  return {
    ...(changed("name") && { name: values.name.trim() }),
    ...(changed("frequency") && { frequency: values.frequency }),
    ...(changed("paymentGroup") && {
      payment_group: values.paymentGroup.trim() || null,
    }),
    ...((changed("startDay") || changed("frequency")) &&
      hasStartDay(values.frequency) && {
        pay_period_start_day: values.startDay,
      }),
    ...(changed("taxYear") && { tax_year: Number(values.taxYear) }),
    ...(changed("firstPeriodStart") && {
      first_period_start: values.firstPeriodStart,
    }),
    ...(changed("firstPayDate") && { first_pay_date: values.firstPayDate }),
  };
};

/** "Edit Payrun Schedule" dialog opened from the Edit Pay Run screen. */
export const ScheduleFormModal = ({
  schedule,
  onSaved,
}: ScheduleFormModalProps) => {
  const { closeModal } = useModal();
  const payroll = usePayrollApi();
  const saving = useGuardedMutation();
  const [values, setValues] = useState(() => valuesFrom(schedule));

  const setField = (name: keyof ScheduleFormValues, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  const submit = (event: React.SyntheticEvent) => {
    event.preventDefault();
    if (!isComplete(values)) return;
    const changes = scheduleChanges(schedule, values);
    if (Object.keys(changes).length === 0) return closeModal();
    saving.run(
      () =>
        payroll.patch(
          `schedules/${encodeURIComponent(schedule.schedule_id)}`,
          changes,
        ),
      () => {
        closeModal();
        onSaved();
      },
    );
  };

  const { start, end } = schedule.tax_year_range;

  return (
    <ModalShell title="Edit Payrun Schedule">
      <form
        id="edit-schedule"
        onSubmit={submit}
        className="max-h-[70vh] space-y-8 overflow-y-auto my-5"
      >
        <Input
          name="name"
          label="Schedule Name"
          value={values.name}
          onChange={(event) => setField("name", event.target.value)}
        />
        <Select
          name="frequency"
          label="Payrun Frequency"
          optional
          options={frequencyOptions}
          value={values.frequency}
          onChange={(event) => setField("frequency", event.target.value)}
        />
        <Input
          name="paymentGroup"
          label="Payment Group"
          optional
          placeholder="Salaried staff"
          value={values.paymentGroup}
          onChange={(event) => setField("paymentGroup", event.target.value)}
        />
        {hasStartDay(values.frequency) && (
          <Select
            name="startDay"
            label="Pay Period Start Day"
            options={weekdayOptions}
            value={values.startDay}
            onChange={(event) => setField("startDay", event.target.value)}
          />
        )}
        <Select
          name="taxYear"
          label="Tax Year"
          optional
          options={taxYearOptions(schedule.tax_year)}
          value={values.taxYear}
          onChange={(event) => setField("taxYear", event.target.value)}
        />
        <Input
          name="taxYearRange"
          label="Tax Year Range"
          optional
          disabled
          helperText="The calendar year of the tax year."
          value={`${displayDate(start)} - ${displayDate(end)}`}
        />
        <Input
          name="firstPeriodStart"
          label="First Pay Run Period"
          type="date"
          optional
          helperText="The day the first pay period starts."
          value={values.firstPeriodStart}
          onChange={(event) => setField("firstPeriodStart", event.target.value)}
        />
        <Input
          name="firstPayDate"
          label="Payment Date"
          type="date"
          optional
          value={values.firstPayDate}
          onChange={(event) => setField("firstPayDate", event.target.value)}
        />
      </form>
      {saving.error && (
        <p
          role="alert"
          className="whitespace-pre-line body-sm text-(--color-text-error)"
        >
          {saving.error}
        </p>
      )}
      <div className="mt-12 flex justify-between items-center gap-3 w-full">
        <Button size="SMALL" color="WHITE" className="w-full" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL"
          type="submit"
          className="w-full"
          form="edit-schedule"
          disabled={saving.busy || !isComplete(values)}
        >
          Save
        </Button>
      </div>
    </ModalShell>
  );
};
