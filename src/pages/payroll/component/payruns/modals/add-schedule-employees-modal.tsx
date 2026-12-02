import { useMemo } from "react";
import type { PayrollEmployee } from "@/utils/lib/types/payroll.types";
import { usePayrollApi } from "../../../common/use-payroll-api";
import { usePayrollRead } from "../../../common/use-payroll-read";
import { candidateFromEmployee } from "../team-members";
import { AddEmployeeModal } from "./add-employee-modal";

interface AddScheduleEmployeesModalProps {
  scheduleId: string;
  existingIds: string[];
  onAdded: () => void;
}

/**
 * "Add Employee to Pay run" for a saved schedule: active hires not on it yet,
 * with the ones the API marks ineligible shown disabled.
 */
export const AddScheduleEmployeesModal = ({
  scheduleId,
  existingIds,
  onAdded,
}: AddScheduleEmployeesModalProps) => {
  const payroll = usePayrollApi();
  const schedule = `schedules/${encodeURIComponent(scheduleId)}`;
  const eligible = usePayrollRead<{ employees: PayrollEmployee[] }>(
    `${schedule}/eligible-employees`,
  );
  const candidates = useMemo(
    () => eligible.data?.employees.map(candidateFromEmployee),
    [eligible.data],
  );

  return (
    <AddEmployeeModal
      employees={candidates}
      existingIds={existingIds}
      loadError={eligible.error}
      onAdd={(picked) =>
        payroll
          .post(`${schedule}/employees`, { hire_ids: picked.map(({ id }) => id) })
          .then(onAdded)
      }
    />
  );
};
