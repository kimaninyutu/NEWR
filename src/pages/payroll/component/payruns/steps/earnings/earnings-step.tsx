import { useState } from "react";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { payRunSchedule, type Employee } from "../../data";
import { EmployeeTable } from "../../components/employee-table";
import { EmployeeToolbar } from "./employee-toolbar";
import { ScheduleSummaryCard } from "../../components/schedule-summary-card";
import { ConfirmActionModal } from "../../components/confirm-action-modal";
import { EmployeePayrunEmptyState } from "../../components/employee-payrun-empty-state";
import { EmployeeRowMenu } from "../../edit/employee-row-menu";
import { AddEmployeeModal } from "../../modals/add-employee-modal";
import { EmployeePayDetailModal } from "../../modals/employee-pay-detail-modal";
import { PayrunStatusModal } from "../../modals/payrun-status-modal";
import { SaveScheduleModal } from "../../modals/save-schedule-modal";

interface EarningsStepProps {
  onContinue: () => void;
  /** Called after the "Pay Run Schedule Saved" confirmation is dismissed. */
  onSaved?: () => void;
}

export const EarningsStep = ({ onContinue, onSaved }: EarningsStepProps) => {
  const { openModal } = useModal();
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [rowMenu, setRowMenu] = useState<{
    employee: Employee;
    rect: DOMRect;
  } | null>(null);

  const shownEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase()),
  );

  const openAddEmployee = () =>
    openModal(
      <AddEmployeeModal
        existingIds={employees.map((employee) => employee.id)}
        onAdd={(added) =>
          setEmployees((current) => [...current, ...added])
        }
      />,
    );

  const skipEmployee = (employee: Employee) =>
    openModal(
      <ConfirmActionModal
        title="Skip Employee"
        message={`Are you sure you want to skip ${employee.name} in this pay run?`}
        confirmLabel="Skip Employee"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Employee Skipped"
              message={`${employee.name} has been skipped for this pay run.`}
            />,
          )
        }
      />,
    );

  const removeEmployee = (employee: Employee) =>
    openModal(
      <ConfirmActionModal
        title="Remove Employee"
        message={`Are you sure you want to remove ${employee.name} from this pay run?`}
        confirmLabel="Remove Employee"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Employee Removed"
              message={`${employee.name} has been removed from this pay run.`}
              onDone={() =>
                setEmployees((current) =>
                  current.filter((item) => item.id !== employee.id),
                )
              }
            />,
          )
        }
      />,
    );

  const openSaveSchedule = () =>
    openModal(
      <SaveScheduleModal
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Pay Run Schedule Saved"
              message="Your pay run schedule has been saved successfully. You can process the pay run anytime at your convenience."
              onDone={onSaved}
            />,
          )
        }
      />,
    );

  return (
    <>
      <article className="mt-7 border border-[#EEEEF4] bg-white p-3 sm:p-5">
        <ScheduleSummaryCard schedule={payRunSchedule} />
        <div className="mt-4">
          <EmployeeToolbar
            search={search}
            onSearchChange={setSearch}
            onAddEmployee={openAddEmployee}
          />
        </div>
        <div className="mt-3">
          {employees.length === 0 ? (
            <EmployeePayrunEmptyState onAddEmployee={openAddEmployee} />
          ) : (
            <EmployeeTable
              employees={shownEmployees}
              onRowAction={(employee, rect) =>
                setRowMenu((current) =>
                  current?.employee.id === employee.id
                    ? null
                    : { employee, rect },
                )
              }
            />
          )}
        </div>
      </article>

      {rowMenu && (
        <EmployeeRowMenu
          employee={rowMenu.employee}
          anchorRect={rowMenu.rect}
          onClose={() => setRowMenu(null)}
          onAddAdjustment={() =>
            openModal(<EmployeePayDetailModal employee={rowMenu.employee} />)
          }
          onSkipEmployee={() => skipEmployee(rowMenu.employee)}
          onRemoveEmployee={() => removeEmployee(rowMenu.employee)}
        />
      )}

      <div className="mx-auto mt-5 flex max-w-[400px] gap-4">
        <Button color="WHITE" onClick={openSaveSchedule}>
          Save Schedule
        </Button>
        <Button className="" onClick={onContinue}>
          Continue
        </Button>
      </div>
    </>
  );
};
