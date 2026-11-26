import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { RUN_STATUSES, runStatusLabel } from "./pay-run-display";

interface PayRunFiltersProps {
  search: string;
  status: string;
  onSearch: (search: string) => void;
  onStatus: (status: string) => void;
}

/** The pay run tables' search box (schedule name) and status filter. */
export const PayRunFilters = ({ search, status, onSearch, onStatus }: PayRunFiltersProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <div className="flex h-9 max-w-[363px] flex-1 items-center gap-2 rounded border border-[#EEEEF4] bg-white px-3">
      <SearchIcon />
      <input
        type="text"
        placeholder="Search pay run"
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
        {RUN_STATUSES.map((value) => (
          <option key={value} value={value}>
            {runStatusLabel(value)}
          </option>
        ))}
      </select>
    </label>
  </div>
);
