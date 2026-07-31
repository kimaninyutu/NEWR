import { useEffect, useRef, useState } from "react";
import { Table, type Column } from "@/components/shared/table";
import Button from "@/components/shared/form/button";
import { DotsIcon, SearchIcon } from "@/components/shared/icons";
import type { MemberDocument, TeamMember } from "@/data/team-fake-data";

const FilterIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2 4h12M4.5 8h7M7 12h2"
      stroke="#363146"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const DocumentsTab = ({ member }: { member: TeamMember }) => {
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const documents = member.documents.filter((d) =>
    d.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const columns: Column<MemberDocument>[] = [
    { header: "Document Name", accessor: "name" },
    { header: "Uploaded on", accessor: "uploadedOn" },
    { header: "Type", accessor: "type" },
    { header: "Date", accessor: "date" },
    {
      header: "",
      render: (d) => (
        <div className="relative" ref={openMenuId === d.name ? menuRef : null}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId((prev) => (prev === d.name ? null : d.name));
            }}
            className="text-gray-400 hover:text-[#3C329D] transition-colors p-2"
          >
            <DotsIcon />
          </button>
          {openMenuId === d.name && (
            <div className="absolute right-0 top-[calc(100%+2px)] z-50 bg-white border border-gray-200 rounded-lg shadow-lg w-32">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(null);
                  console.log("Download", d.name);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#363146] hover:bg-gray-50 transition-colors"
              >
                Download
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(null);
                  console.log("Delete", d.name);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#F04C4C] hover:bg-[#FFF5F5] transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white border border-[#EBEBEF] rounded p-6">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
        <div className="flex items-center gap-3">
          <div className="w-full sm:w-[273px] h-10 rounded bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search employees"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-full text-sm text-[#514A68] focus:outline-none"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-[9px] rounded text-[#363146] bg-[#EEEEF4] transition-colors">
            <FilterIcon />
            Filter
          </button>
        </div>
        <Button onClick={() => console.log("Add document")}>Add Document</Button>
      </div>

      <Table data={documents} columns={columns} keyExtractor={(d) => d.name} />
    </div>
  );
};
