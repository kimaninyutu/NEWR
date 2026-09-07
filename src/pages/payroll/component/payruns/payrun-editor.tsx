import { useState } from "react";
import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import {
  emptyEmployee,
  payRunEmployees,
  payRunSchedule,
  payRunSteps,
} from "./data";
import { EmployeeTable } from "./employee-table";
import { EmployeeToolbar } from "./employee-toolbar";
import { PayRunStepper } from "./payrun-stepper";
import { ScheduleSummaryCard } from "./schedule-summary-card";
import { SaveScheduleModal } from "./modals/save-schedule-modal";

interface PayRunEditorProps {
  onBack: () => void;
}

export const PayRunEditor = ({ onBack }: PayRunEditorProps) => {
  const { openModal } = useModal();
  const [activeStep, setActiveStep] = useState(1);
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState(payRunEmployees);

  const shownEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase()),
  );

  const addEmployee = () =>
    setEmployees((current) => [...current, emptyEmployee()]);

  const continueToNextStep = () =>
    setActiveStep((step) => Math.min(step + 1, payRunSteps.length));

  return (
    <section className="py-7">
      <PayRunStepper
        steps={payRunSteps}
        activeStep={activeStep}
        onBack={onBack}
      />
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
          <EmployeeTable employees={shownEmployees} />
        </div>
      </article>
      <div className="mx-auto mt-5 flex max-w-[400px] gap-4">
        <Button
          color="WHITE"
          className="h-9 flex-1 px-3 py-1 body-xs"
          onClick={() => openModal(<SaveScheduleModal />)}>
          Save Schedule
        </Button>
        <Button
          className="h-9 flex-1 px-3 py-1 body-xs"
          onClick={continueToNextStep}>
          Continue
        </Button>
      </div>
    </section>
  );
};
