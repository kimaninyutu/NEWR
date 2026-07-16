import { SearchIcon } from "@/components/shared/icons";

export default function ClientFilter({
  setIsAddModalOpen,
  onSearch,
}: {
  setIsAddModalOpen: (open: boolean) => void;
  onSearch: (query: string) => void;
}) {
  return (
    <div className="sectionReverse justify-between gap-5">
      <div className="w-full sm:w-[273px] h-[36px] rounded-[4px] bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search clients"
          onChange={(e) => onSearch(e.target.value)}
          className="w-full h-14 text-sm rounded-lg border border-transparent text-[#514A68] focus:outline-none"
        />
      </div>

      <button
        onClick={() => setIsAddModalOpen(true)}
        className="bg-[#3C329D] px-3 py-[7px] text-white text-semibold text-base rounded w-fit">
        Add New Client
      </button>
    </div>
  );
}
