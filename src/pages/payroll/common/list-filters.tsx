import { useId } from "react";
import { SearchIcon } from "@/components/shared/icons";
import { StatusFilter } from "@/components/shared/status-filter";

export interface StatusOption {
  value: string;
  label: string;
}

interface ListFiltersProps {
  placeholder: string;
  statuses: StatusOption[];
  search: string;
  status: string;
  onSearch: (search: string) => void;
  onStatus: (status: string) => void;
}

/** The payroll tables' search box and status filter, the app's usual status menu. */
export const ListFilters = ({
  placeholder,
  statuses,
  search,
  status,
  onSearch,
  onStatus,
}: ListFiltersProps) => {
  const statusMenuId = useId();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex h-9 max-w-[363px] flex-1 items-center gap-2 rounded border border-[#EEEEF4] bg-white px-3">
        <SearchIcon />
        <input
          type="text"
          placeholder={placeholder}
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className="h-full w-full text-sm text-[#514A68] focus:outline-none"
        />
      </div>
      <StatusFilter
        id={statusMenuId}
        label="Filter by status"
        options={[{ value: "", label: "All statuses" }, ...statuses]}
        value={status}
        onChange={onStatus}
        buttonLabel={(selected) =>
          selected?.value ? `Filter: ${selected.label}` : "Filter"
        }
      />
    </div>
  );
};
