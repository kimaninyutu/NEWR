import Button from "@/components/shared/form/button";
import { FilterIcon, SearchIcon } from "@/components/shared/icons";

interface EmployeeToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  onFilter?: () => void;
  onAddEmployee: () => void;
}

export const EmployeeToolbar = ({
  search,
  onSearchChange,
  onFilter,
  onAddEmployee,
}: EmployeeToolbarProps) => (
  <div className="flex flex-col gap-3 sm:flex-row justify-between my-5">
    <div className="flex items-center gap-3">
      <label className="flex h-9 w-[363px] items-center gap-2 rounded border border-[#DFDFEA] px-2 text-[#8B83A4]">
        <SearchIcon />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search employees"
          className="min-w-0 flex-1 border-0 bg-transparent body-xs outline-none"
        />
      </label>
      <Button
        color="WHITE"
        icon={<FilterIcon />}
        className="h-9 gap-2 px-3 py-1 body-xs"
        onClick={onFilter}>
        Filter
      </Button>
    </div>
    <Button className="h-8 px-4 py-1 body-xs" onClick={onAddEmployee}>
      Add Employee
    </Button>
  </div>
);
