import { SearchIcon } from "@/components/shared/icons";

export default function ClientFilter({
  setIsAddModalOpen,
  onSearch,
}: {
  setIsAddModalOpen: (open: boolean) => void;
  onSearch: (query: string) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="w-full sm:w-[273px] h-[36px] rounded-[4px] bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search clients"
          onChange={(e) => onSearch(e.target.value)}
          className="w-full h-10 text-sm rounded-lg border border-transparent text-[#514A68] focus:outline-none"
        />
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
