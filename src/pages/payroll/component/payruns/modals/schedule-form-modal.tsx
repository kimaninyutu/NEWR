import { useState } from "react";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select, { type SelectOption } from "@/components/shared/form/select";
import { useModal } from "@/utils/hooks/useModal";
import {
  firstPayRunPeriodOptions,
  payPeriodStartDayOptions,
  paymentGroupOptions,
  scheduleFrequencyOptions,
  taxYearOptions,
  taxYearRangeOptions,
} from "../data";
import { ModalShell } from "./modal-shell";

interface ScheduleFormModalProps {
  onCreated: () => void;
}

interface ScheduleFormValues {
  scheduleName: string;
  frequency: string;
  paymentGroup: string;
  startDay: string;
  taxYear: string;
  taxYearRange: string;
  firstPayRunPeriod: string;
  paymentDate: string;
}

const selectFields: {
  name: keyof ScheduleFormValues;
  label: string;
  options: SelectOption[];
}[] = [
  {
    name: "frequency",
    label: "Payrun Frequency",
    options: scheduleFrequencyOptions,
  },
  { name: "paymentGroup", label: "Payment Group", options: paymentGroupOptions },
  {
    name: "startDay",
    label: "Pay Period Start Day",
    options: payPeriodStartDayOptions,
  },
  { name: "taxYear", label: "Tax Year", options: taxYearOptions },
  { name: "taxYearRange", label: "Tax Year Range", options: taxYearRangeOptions },
  {
    name: "firstPayRunPeriod",
    label: "First Pay Run Period",
    options: firstPayRunPeriodOptions,
  },
];

const initialValues: ScheduleFormValues = {
  scheduleName: "Bi-Weekly Schedule",
  frequency: scheduleFrequencyOptions[1].value,
  paymentGroup: paymentGroupOptions[0].value,
  startDay: payPeriodStartDayOptions[0].value,
  taxYear: taxYearOptions[0].value,
  taxYearRange: taxYearRangeOptions[0].value,
  firstPayRunPeriod: firstPayRunPeriodOptions[0].value,
  paymentDate: "2026-03-15",
};

export const ScheduleFormModal = ({ onCreated }: ScheduleFormModalProps) => {
  const { closeModal } = useModal();
  const [values, setValues] = useState<ScheduleFormValues>(initialValues);

  const setField = (name: keyof ScheduleFormValues, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!values.scheduleName.trim()) return;
    closeModal();
    onCreated();
  };

  return (
    <ModalShell title="Create Payrun Schedule">
      <form
        onSubmit={submit}
        className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
        <Input
          name="scheduleName"
          label="Schedule Name"
          optional
          value={values.scheduleName}
          onChange={(event) => setField("scheduleName", event.target.value)}
        />
        {selectFields.map((field) => (
          <Select
            key={field.name}
            name={field.name}
            label={field.label}
            optional
            options={field.options}
            value={values[field.name]}
            onChange={(event) => setField(field.name, event.target.value)}
          />
        ))}
        <Input
          name="paymentDate"
          label="Payment Date"
          type="date"
          optional
          value={values.paymentDate}
          onChange={(event) => setField("paymentDate", event.target.value)}
        />
      </form>
      <div className="mt-4 flex gap-3">
        <Button
          type="button"
          color="WHITE"
          className="h-8 flex-1 px-2 py-1 body-xs"
          onClick={closeModal}>
          Cancel
        </Button>
        <Button
          type="button"
          className="h-8 flex-1 px-2 py-1 body-xs"
          onClick={submit}>
          Create Schedule
        </Button>
      </div>
    </ModalShell>
  );
};
