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
import { ModalShell } from "../../../common/modal-shell";

interface ScheduleFormModalProps {
  /** "create" (default) shows "Create Schedule"; "edit" shows "Save". */
  mode?: "create" | "edit";
  /** Called after the form is submitted (create or save). */
  onCreated?: () => void;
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
  {
    name: "paymentGroup",
    label: "Payment Group",
    options: paymentGroupOptions,
  },
  {
    name: "startDay",
    label: "Pay Period Start Day",
    options: payPeriodStartDayOptions,
  },
  { name: "taxYear", label: "Tax Year", options: taxYearOptions },
  {
    name: "taxYearRange",
    label: "Tax Year Range",
    options: taxYearRangeOptions,
  },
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

export const ScheduleFormModal = ({
  mode = "create",
  onCreated,
}: ScheduleFormModalProps) => {
  const { closeModal } = useModal();
  const [values, setValues] = useState<ScheduleFormValues>(initialValues);

  const isEdit = mode === "edit";

  const setField = (name: keyof ScheduleFormValues, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!values.scheduleName.trim()) return;
    closeModal();
    onCreated?.();
  };

  return (
    <ModalShell
      title={isEdit ? "Edit Payrun Schedule" : "Create Payrun Schedule"}>
      <form
        onSubmit={submit}
        className="max-h-[70vh] space-y-8 overflow-y-auto my-5">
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
      <div className="mt-12 flex justify-between items-center gap-3 w-full">
        <Button color="WHITE" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button onClick={submit}>{isEdit ? "Save" : "Create Schedule"}</Button>
      </div>
    </ModalShell>
  );
};
