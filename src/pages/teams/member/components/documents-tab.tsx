import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { Table, type Column } from "@/components/shared/table";
import Button from "@/components/shared/form/button";
import { DotsIcon, SearchIcon } from "@/components/shared/icons";
import type { Hire, HireDocument } from "@/utils/lib/types/hiring.types";
import { formatFileSize, humanizeKey } from "@/utils/utils";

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

export const DocumentsTab = ({ hire }: { hire: Hire }) => {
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

  const documents = hire.documents.filter((d) =>
    d.file_name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const columns: Column<HireDocument>[] = [
    { header: "Document Name", accessor: "file_name" },
    { header: "Category", render: (d) => humanizeKey(d.category) },
    {
      header: "Uploaded on",
      render: (d) => format(new Date(d.created_at), "dd/MM/yyyy"),
    },
    { header: "Size", render: (d) => formatFileSize(d.size_bytes) },
    {
      header: "",
      render: (d) => (
        <div className="relative" ref={openMenuId === d.document_id ? menuRef : null}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId((prev) => (prev === d.document_id ? null : d.document_id));
            }}
            className="text-gray-400 hover:text-[#3C329D] transition-colors p-2"
          >
            <DotsIcon />
          </button>
          {openMenuId === d.document_id && (
            <div className="absolute right-0 top-[calc(100%+2px)] z-50 bg-white border border-gray-200 rounded-lg shadow-lg w-32">
              <a
                href={d.download_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(null);
                }}
                className="block w-full text-left px-4 py-2 text-sm text-[#363146] hover:bg-gray-50 transition-colors"
              >
                Download
              </a>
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
              placeholder="Search documents"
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

      {documents.length ? (
        <Table data={documents} columns={columns} keyExtractor={(d) => d.document_id} />
      ) : (
        <p className="text-sm text-[#8B83A4] text-center py-10">
          No documents uploaded yet.
        </p>
      )}
    </div>
  );
};
