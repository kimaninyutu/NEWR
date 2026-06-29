import { useState } from "react";
import { ChevronDownIcon, SearchIcon } from "../../../../components/shared/icons";

export interface InvoiceFilters {
  status?: string;
  date_from?: string;
  date_to?: string;
}

interface FilterBarProps {
  onFilter: (filters: InvoiceFilters) => void;
}

const statusOptions = [
  { label: "All Status", value: "" },
  { label: "Draft", value: "draft" },
  { label: "Sent", value: "sent" },
  { label: "Paid", value: "paid" },
  { label: "Overdue", value: "overdue" },
  { label: "Void", value: "void" },
];

export default function FilterBar({ onFilter }: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showDateInputs, setShowDateInputs] = useState(false);

  const applyFilters = (overrides: Partial<InvoiceFilters> = {}) => {
    const filters: InvoiceFilters = {
      status: overrides.status !== undefined ? overrides.status : selectedStatus || undefined,
      date_from: overrides.date_from !== undefined ? overrides.date_from : dateFrom || undefined,
      date_to: overrides.date_to !== undefined ? overrides.date_to : dateTo || undefined,
    };
    // Strip undefined keys
    Object.keys(filters).forEach(
      (k) => filters[k as keyof InvoiceFilters] === undefined && delete filters[k as keyof InvoiceFilters],
    );
    onFilter(filters);
  };

  const handleStatusSelect = (value: string) => {
    setSelectedStatus(value);
    setOpenDropdown(null);
    applyFilters({ status: value || undefined });
  };

  const handleDateApply = () => {
    setShowDateInputs(false);
    applyFilters();
  };

  const clearFilters = () => {
    setSelectedStatus("");
    setDateFrom("");
    setDateTo("");
    setShowDateInputs(false);
    onFilter({});
  };

  const hasDateFilter = dateFrom || dateTo;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Search — UI only for now */}
      <div className="w-full sm:w-[273px] h-[36px] rounded-[4px] bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search invoices"
          className="w-full h-10 text-sm rounded-lg border border-transparent text-[#514A68] focus:outline-none"
        />
      </div>

      {/* Status */}
      <div className="relative">
        <button
          onClick={() => setOpenDropdown((p) => (p === "status" ? null : "status"))}
          className="flex items-center gap-2 px-3 py-[7px] rounded text-[#363146] bg-[#EEEEF4] transition-colors whitespace-nowrap"
        >
          {statusOptions.find((s) => s.value === selectedStatus)?.label ?? "Status"}
          <span className={`transition-all duration-200 ${openDropdown === "status" ? "rotate-180" : ""}`}>
            <ChevronDownIcon />
          </span>
        </button>
        {openDropdown === "status" && (
          <div className="absolute left-0 top-[calc(100%+4px)] z-20 bg-white border border-gray-200 rounded-lg shadow-lg min-w-full overflow-hidden">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleStatusSelect(option.value)}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                  selectedStatus === option.value ? "text-[#3C329D] font-medium" : "text-[#363146]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Date filter */}
      <div className="relative">
        <button
          onClick={() => setShowDateInputs((p) => !p)}
          className={`flex items-center gap-2 px-3 py-[7px] rounded transition-colors whitespace-nowrap bg-[#EEEEF4] ${
            hasDateFilter ? "text-[#3C329D]" : "text-[#363146]"
          }`}
        >
          Filter by Date
          {hasDateFilter && <span className="w-1.5 h-1.5 rounded-full bg-[#3C329D]" />}
        </button>

        {showDateInputs && (
          <div className="absolute left-0 top-[calc(100%+4px)] z-20 bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-[260px]">
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#514A68] mb-1 block">From</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full border border-[#DFDFEA] rounded px-3 py-1.5 text-sm text-[#363146] focus:outline-none focus:border-[#3C329D]"
                />
              </div>
              <div>
                <label className="text-xs text-[#514A68] mb-1 block">To</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full border border-[#DFDFEA] rounded px-3 py-1.5 text-sm text-[#363146] focus:outline-none focus:border-[#3C329D]"
                />
              </div>
              <button
                onClick={handleDateApply}
                className="w-full py-2 rounded bg-[#3C329D] text-white text-sm font-semibold hover:bg-[#342a8d] transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Clear */}
      {(selectedStatus || hasDateFilter) && (
        <button
          onClick={clearFilters}
          className="px-3 py-[7px] rounded transition-colors whitespace-nowrap text-[#514A68] bg-[#EEEEF4] hover:bg-[#e5e5eb] text-sm"
        >
          Clear
        </button>
      )}
    </div>
  );
}
