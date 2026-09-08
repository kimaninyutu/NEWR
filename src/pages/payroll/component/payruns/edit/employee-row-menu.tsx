import { PlusIcon, SkipIcon, TrashIcon } from "@/components/shared/icons";
import type { Employee } from "../data";

interface EmployeeRowMenuProps {
  employee: Employee;
  onAddAdjustment: () => void;
  onSkipEmployee: () => void;
  onRemoveEmployee: () => void;
}

/** Action sheet for a single employee row on the Edit Pay Run screen. */
export const EmployeeRowMenu = ({
  employee,
  onAddAdjustment,
  onSkipEmployee,
  onRemoveEmployee,
}: EmployeeRowMenuProps) => (
  <div className="w-[calc(100vw-32px)] max-w-[220px] rounded-lg bg-white p-1.5 shadow-xl">
    <p className="px-2.5 py-1.5 body-xs text-[#8B83A4]">{employee.name}</p>
    <button
      type="button"
      onClick={onAddAdjustment}
      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 body-xs-semibold text-[#363146] hover:bg-[#F7F8FF]">
      <PlusIcon color="#3C329D" />
      Add Adjustments
    </button>
    <button
      type="button"
      onClick={onSkipEmployee}
      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 body-xs-semibold text-[#363146] hover:bg-[#F7F8FF]">
      <SkipIcon />
      Skip Employee
    </button>
    <button
      type="button"
      onClick={onRemoveEmployee}
      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 body-xs-semibold text-[#F04C4C] hover:bg-[#FDECEC]">
      <TrashIcon />
      Remove Employee
    </button>
  </div>
);
