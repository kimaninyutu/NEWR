import { FilterIcon, SearchIcon } from "@/components/shared/icons";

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

/** The payroll tables' search box and status filter. */
export const ListFilters = ({
  placeholder,
  statuses,
  search,
  status,
  onSearch,
  onStatus,
}: ListFiltersProps) => (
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
    <label className="relative flex h-9 items-center gap-2 rounded bg-[#EEEEF4] px-3 text-[#363146]">
      <FilterIcon />
      <span className="sr-only">Filter by status</span>
      <select
        value={status}
        onChange={(event) => onStatus(event.target.value)}
        className="h-full cursor-pointer appearance-none bg-transparent text-sm outline-none"
      >
        <option value="">All statuses</option>
        {statuses.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  </div>
);
