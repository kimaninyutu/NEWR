import { useState } from "react";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { ModalShell } from "../../../common/modal-shell";
import { ScheduleFields } from "../components/schedule-fields";
import { createScheduleValues, isScheduleValid, type ScheduleValues } from "../schedule";
import { PayrunStatusModal } from "./payrun-status-modal";

interface CreateScheduleModalProps {
  /** Called when "View Payrun" is pressed on the confirmation. */
  onCreated?: (values: ScheduleValues) => void;
}

/** "Create Payrun Schedule" dialog opened from "New Pay Run". */
export const CreateScheduleModal = ({ onCreated }: CreateScheduleModalProps) => {
  const { openModal, closeModal } = useModal();
  const [values, setValues] = useState(() => createScheduleValues("Monthly"));

  const createSchedule = () =>
    openModal(
      <PayrunStatusModal
        title="Schedule Created"
        message="Your payrun schedule is set up. All employees matching the selected pay frequency will be included automatically."
        buttonText="View Payrun"
        onDone={() => onCreated?.(values)}
      />,
    );

  return (
    <ModalShell title="Create Payrun Schedule">
      <div className="max-h-[70vh] overflow-y-auto pr-1">
        <ScheduleFields values={values} onChange={setValues} />
      </div>
      <div className="mt-6 flex items-center gap-8">
        <Button size="SMALL" color="WHITE" className="flex-1" onClick={closeModal}>
          Cancel
        </Button>
        <Button size="SMALL"
          className="flex-1 normal-case"
          disabled={!isScheduleValid(values)}
          onClick={createSchedule}>
          Create Schedule
        </Button>
      </div>
    </ModalShell>
  );
};
