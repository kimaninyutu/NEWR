import { useNavigate } from "react-router";
import { ReadError } from "@/components/shared/read-error";
import { useModal } from "@/utils/hooks/useModal";
import type { PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { PayrollLoading } from "../../common/payroll-loading";
import { usePayrollRead } from "../../common/use-payroll-read";
import { editSchedulePath, processSchedulePath, scheduleCalendarPath } from "../../routes";
import { PayRunEmptyState } from "./components/payrun-empty-state";
import { CreateScheduleModal } from "./modals/create-schedule-modal";
import { ActivePayRuns } from "./active-pay-runs";

const PayRuns = () => {
  const { openModal } = useModal();
  const navigate = useNavigate();
  const schedules = usePayrollRead<{ schedules: PayrollSchedule[] }>("schedules");

  const openCreateSchedule = () =>
    openModal(
      <CreateScheduleModal
        onCreated={(scheduleId) => navigate(editSchedulePath(scheduleId))}
      />,
    );

  if (schedules.error)
    return <ReadError error={schedules.error} onRetry={schedules.reload} />;
  if (!schedules.data) return <PayrollLoading label="Loading pay runs" />;

  if (schedules.data.schedules.length === 0) {
    return <PayRunEmptyState onCreateSchedule={openCreateSchedule} />;
  }

  return (
    <ActivePayRuns
      schedules={schedules.data.schedules}
      onNewRun={openCreateSchedule}
      onProcess={(scheduleId) => navigate(processSchedulePath(scheduleId))}
      onEdit={(scheduleId) => navigate(editSchedulePath(scheduleId))}
      onRunChanged={schedules.reload}
      onOpenCalendar={(scheduleId) => navigate(scheduleCalendarPath(scheduleId))}
    />
  );
};

export default PayRuns;
