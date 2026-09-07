import { useState } from "react";
import { useModal } from "@/utils/hooks/useModal";
import { PayRunEditor } from "./payrun-editor";
import { PayRunEmptyState } from "./payrun-empty-state";
import { ScheduleFormModal } from "./modals/schedule-form-modal";

const PayRuns = () => {
  const { openModal } = useModal();
  const [hasSchedule, setHasSchedule] = useState(false);

  if (hasSchedule) {
    return <PayRunEditor onBack={() => setHasSchedule(false)} />;
  }

  return (
    <PayRunEmptyState
      onCreateSchedule={() =>
        openModal(
          <ScheduleFormModal onCreated={() => setHasSchedule(true)} />,
        )
      }
    />
  );
};

export default PayRuns;
