import { useState } from "react";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { emptyEmployee, payRunEmployees, payRunSchedule } from "../../data";
import { EmployeeTable } from "../../components/employee-table";
import { EmployeeToolbar } from "./employee-toolbar";
import { ScheduleSummaryCard } from "../../components/schedule-summary-card";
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
  const [employees, setEmployees] = useState(payRunEmployees);

  const shownEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase()),
  );

  const addEmployee = () =>
    setEmployees((current) => [...current, emptyEmployee()]);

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
            onAddEmployee={addEmployee}
          />
        </div>
        <div className="mt-3">
          <EmployeeTable
            employees={shownEmployees}
            onRowAction={(employee) =>
              openModal(<EmployeePayDetailModal employee={employee} />)
            }
          />
        </div>
      </article>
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
