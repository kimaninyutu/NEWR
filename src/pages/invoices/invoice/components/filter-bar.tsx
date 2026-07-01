import { useState } from "react";
import { ChevronDownIcon, SearchIcon } from "@/components/shared/icons";
import DateFilterModal from "./date-filter-modal";

export interface InvoiceFilters {
  status?: string;
  date_from?: string;
  date_to?: string;
}

interface FilterBarProps {
  onFilter: (filters: InvoiceFilters) => void;
  onSearch: (query: string) => void;
}

const statusOptions = [
  { label: "All Status", value: "" },
  { label: "Draft", value: "draft" },
  { label: "Sent", value: "sent" },
  { label: "Paid", value: "paid" },
  { label: "Overdue", value: "overdue" },
  { label: "Void", value: "void" },
];

export default function FilterBar({ onFilter, onSearch }: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showDateModal, setShowDateModal] = useState(false);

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

  const handleDateConfirm = (from: string, to: string) => {
    setDateFrom(from);
    setDateTo(to);
    setShowDateModal(false);
    applyFilters({ date_from: from || undefined, date_to: to || undefined });
  };

  const clearFilters = () => {
    setSelectedStatus("");
    setDateFrom("");
    setDateTo("");
    onFilter({});
  };

  const hasDateFilter = dateFrom || dateTo;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Search */}
      <div className="w-full sm:w-[273px] h-[36px] rounded-[4px] bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search invoices"
          onChange={(e) => onSearch(e.target.value)}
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
      <button
        onClick={() => setShowDateModal(true)}
        className={`flex items-center gap-2 px-3 py-[7px] rounded transition-colors whitespace-nowrap bg-[#EEEEF4] ${
          hasDateFilter ? "text-[#3C329D]" : "text-[#363146]"
        }`}
      >
        Filter by Date
        {hasDateFilter && <span className="w-1.5 h-1.5 rounded-full bg-[#3C329D]" />}
      </button>

      {showDateModal && (
        <DateFilterModal
          onConfirm={handleDateConfirm}
          onClose={() => setShowDateModal(false)}
          initialFrom={dateFrom}
          initialTo={dateTo}
        />
      )}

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
