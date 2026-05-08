/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from "react";
import {
  ChevronDownIcon,
  SearchIcon,
} from "../../../../components/shared/icons";

export default function ClientFilter({
  setIsAddModalOpen,
}: {
  setIsAddModalOpen: (open: boolean) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const [selectedStatus, setSelectedStatus] = useState("");

  const filterMetadata = {
    statuses: [
      { label: "All Status", value: "" },
      { label: "Successful", value: "success" },
      { label: "Pending", value: "pending" },
      { label: "Overdue", value: "overdue" },
      { label: "Paid", value: "paid" },
      { label: "Failed", value: "failed" },
    ],
  };

  const toggleDropdown = (type: string) => {
    setOpenDropdown((prev) => (prev === type ? null : type));
  };

  const getSelectedLabel = (type: string) => {
    if (type === "status") {
      return (
        filterMetadata.statuses.find((s) => s.value === selectedStatus)
          ?.label || "Status"
      );
    }
  };

  return (
    <div className="flex items-center justify-between ">
      <div className="flex items-center gap-4">
        <div className="w-full sm:w-[273px] h-[36px] rounded-[4px] bg-white border border-[#EEEEF4] flex items-center justify-center gap-2 px-3">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search for transaction"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 body-xs rounded-lg border border-transparent text-(--color-text-disabled) focus:outline-none"
          />
        </div>

        {/* Status */}
        <div className="relative">
          <button
            onClick={() => toggleDropdown("status")}
            className="flex items-center gap-2 px-3 py-[7px] rounded text-[#363146] bg-[#EEEEF4] transition-colors whitespace-nowrap"
          >
            {getSelectedLabel("status")}
            <span
              className={`transition-all duration-300 ${openDropdown === "status" ? "rotate-180" : ""}`}
            >
              <ChevronDownIcon />
            </span>
          </button>

          {openDropdown === "status" && (
            <div className="absolute left-0 top-[calc(100%+4px)] z-20 bg-white border border-gray-200 rounded-lg shadow-lg min-w-full overflow-hidden">
              {filterMetadata.statuses.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setSelectedStatus(option.value);
                    setOpenDropdown(null);
                  }}
                  className={`w-full text-left px-4 py-2 body-sm hover:bg-gray-50 transition-colors ${
                    selectedStatus === option.value
                      ? "text-[#3C329D] font-normal"
                      : ""
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => setIsAddModalOpen(true)}
        className="flex items-center justify-center px-6 py-2.5 rounded bg-[#3C329D] text-white font-semibold text-sm hover:bg-[#342a8d] transition-colors"
      >
        Add New Client
      </button>
    </div>
  );
}
