import { useState } from "react";
import { ChevronDownIcon, CloseIcon } from "@/components/shared/icons";
import DateFilterModal from "./date-filter-modal";
import type { TransactionMetadata } from "@/utils/lib/types/transaction.types";

export interface TransactionFilters {
  type: string;
  status: string;
  currency: string;
  dateFrom: string;
  dateTo: string;
}

type FilterKey = "type" | "status" | "currency";

interface FilterBarProps {
  metadata: TransactionMetadata | null;
  filters: TransactionFilters;
  onChange: (filters: TransactionFilters) => void;
}

const DEFAULT_LABELS: Record<FilterKey, string> = {
  type: "All Transactions",
  status: "All Statuses",
  currency: "All Currencies",
};

export default function FilterBar({
  metadata,
  filters,
  onChange,
}: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<FilterKey | null>(null);
  const [showDateFilter, setShowDateFilter] = useState(false);

  const optionsFor = (key: FilterKey) => {
    if (!metadata) return [];
    if (key === "type") return metadata.types;
    if (key === "status") return metadata.statuses;
    return metadata.currencies;
  };

  const getSelectedLabel = (key: FilterKey) =>
    optionsFor(key).find((o) => o.value === filters[key])?.label ??
    DEFAULT_LABELS[key];

  const selectOption = (key: FilterKey, value: string) => {
    onChange({ ...filters, [key]: value });
    setOpenDropdown(null);
  };

  const handleDateConfirm = (dateFrom: string, dateTo: string) => {
    onChange({ ...filters, dateFrom, dateTo });
    setShowDateFilter(false);
  };

  const hasActiveFilters =
    filters.type !== "all" ||
    filters.status !== "all" ||
    filters.currency !== "all" ||
    !!filters.dateFrom ||
    !!filters.dateTo;

  const clearFilters = () => {
    onChange({
      type: "all",
      status: "all",
      currency: "all",
      dateFrom: "",
      dateTo: "",
    });
  };

  const renderDropdown = (key: FilterKey) => (
    <div className="relative">
      <button
        onClick={() => setOpenDropdown((p) => (p === key ? null : key))}
        className="flex items-center gap-2 px-3 py-[7px] rounded-lg body-sm text-[#363146] bg-[#EEEEF4] transition-colors whitespace-nowrap">
        {getSelectedLabel(key)}
        <ChevronDownIcon />
      </button>
      {openDropdown === key && optionsFor(key).length > 0 && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-20 bg-white border border-gray-200 rounded-lg shadow-lg min-w-full overflow-hidden">
          {optionsFor(key).map((option) => (
            <button
              key={option.value}
              onClick={() => selectOption(key, option.value)}
              className={`w-full text-left px-4 py-2 body-sm hover:bg-gray-50 transition-colors whitespace-nowrap ${
                filters[key] === option.value
                  ? "text-[#3C329D] font-medium"
                  : "text-[#363146]"
              }`}>
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex items-center flex-wrap gap-3 mb-6">
      {renderDropdown("type")}
      {renderDropdown("status")}
      {renderDropdown("currency")}

      <button
        onClick={() => setShowDateFilter(true)}
        className={`flex items-center gap-2 px-3 py-[7px] rounded-lg body-sm bg-[#EEEEF4] transition-colors whitespace-nowrap ${
          filters.dateFrom || filters.dateTo
            ? "text-[#3C329D]"
            : "text-[#363146]"
        }`}>
        Filter by Date
        {(filters.dateFrom || filters.dateTo) && (
          <span className="w-1.5 h-1.5 rounded-full bg-[#3C329D]" />
        )}
      </button>

      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1.5 px-3 py-[7px] rounded-lg body-sm text-[#F04C4C] bg-[#FFF0F0] hover:bg-[#FFE0E0] transition-colors whitespace-nowrap">
          <CloseIcon color="#F04C4C" />
          Clear Filters
        </button>
      )}

      {openDropdown && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setOpenDropdown(null)}
        />
      )}

      {showDateFilter && (
        <DateFilterModal
          onConfirm={handleDateConfirm}
          onClose={() => setShowDateFilter(false)}
          initialFrom={filters.dateFrom}
          initialTo={filters.dateTo}
        />
      )}
    </div>
  );
}
