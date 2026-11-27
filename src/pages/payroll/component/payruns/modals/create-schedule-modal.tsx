import { useState } from "react";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollScheduleRef } from "@/utils/lib/types/payroll.types";
import { ModalShell } from "../../../common/modal-shell";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { ScheduleFields } from "../components/schedule-fields";
import {
  createScheduleValues,
  firstPayDate,
  isScheduleValid,
  toCreateScheduleRequest,
} from "../schedule";
import { PayrunStatusModal } from "./payrun-status-modal";

interface CreateScheduleModalProps {
  /** Called with the new schedule when "View Payrun" is pressed on the confirmation. */
  onCreated: (scheduleId: string) => void;
}

/** "Create Payrun Schedule" dialog opened from "New Pay Run". */
export const CreateScheduleModal = ({ onCreated }: CreateScheduleModalProps) => {
  const { openModal, closeModal } = useModal();
  const payroll = usePayrollApi();
  const creating = useGuardedMutation();
  const [values, setValues] = useState(() => createScheduleValues("Monthly"));

  const createSchedule = () => {
    const payDate = firstPayDate(values);
    if (!payDate) return;
    creating.run(
      () =>
        payroll.post<{ schedule: PayrollScheduleRef }>(
          "schedules",
          toCreateScheduleRequest(values, payDate),
        ),
      (response) => {
        const { schedule_id } = response.data.data.schedule;
        openModal(
          <PayrunStatusModal
            title="Schedule Created"
            message="Your payrun schedule is set up. Add the employees you want to pay on it next."
            buttonText="View Payrun"
            onDone={() => onCreated(schedule_id)}
          />,
        );
      },
    );
  };

  return (
    <ModalShell title="Create Payrun Schedule">
      <div className="max-h-[70vh] overflow-y-auto pr-1">
        <ScheduleFields values={values} onChange={setValues} />
      </div>
      {creating.error && (
        <p role="alert" className="mt-4 whitespace-pre-line body-sm text-(--color-text-error)">
          {creating.error}
        </p>
      )}
      <div className="mt-6 flex items-center gap-8">
        <Button size="SMALL" color="WHITE" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL"
          className="flex-1 normal-case"
          disabled={!isScheduleValid(values) || creating.busy}
          onClick={createSchedule}>
          Create Schedule
        </Button>
      </div>
    </ModalShell>
  );
};
