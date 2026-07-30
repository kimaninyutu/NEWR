import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import Button from "@/components/shared/form/button";
import { Table, type Column } from "@/components/shared/table";
import { DotsIcon, SearchIcon } from "@/components/shared/icons";
import {
  FAKE_TEAM_MEMBERS,
  type MemberCategory,
  type TeamMember,
} from "@/data/team-fake-data";

const FilterIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2 4h12M4.5 8h7M7 12h2"
      stroke="#363146"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const TABS: { label: string; value: MemberCategory | "all" }[] = [
  { label: "All Workers", value: "all" },
  { label: "Direct Employees", value: "direct_employee" },
  { label: "Global Employees", value: "global_employee" },
  { label: "Contractors", value: "contractor" },
];

const TeamsPage = () => {
  useDocumentTitle("Rolla Business - Teams");
  const navigate = useNavigate();

  const [tab, setTab] = useState<MemberCategory | "all">("all");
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

  const members = useMemo(() => {
    const query = search.trim().toLowerCase();
    return FAKE_TEAM_MEMBERS.filter((m) => {
      const matchesTab = tab === "all" || m.category === tab;
      const matchesSearch =
        !query ||
        m.name.toLowerCase().includes(query) ||
        m.role.toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [tab, search]);

  const columns: Column<TeamMember>[] = [
    { header: "Name", accessor: "name" },
    { header: "Employment Type", accessor: "employmentType" },
    {
      header: "Country",
      render: (m) => (
        <span className="flex items-center justify-center gap-1.5">
          {m.country}
        </span>
      ),
    },
    { header: "Currency", accessor: "currency" },
    { header: "Pay Type", accessor: "payType" },
    { header: "Role", accessor: "role" },
    {
      header: "",
      render: (m) => (
        <div className="relative" ref={openMenuId === m.id ? menuRef : null}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId((prev) => (prev === m.id ? null : m.id));
            }}
            className="text-gray-400 hover:text-[#3C329D] transition-colors p-2">
            <DotsIcon />
          </button>
          {openMenuId === m.id && (
            <div className="absolute right-0 top-[calc(100%+2px)] z-50 bg-white border border-gray-200 rounded-lg shadow-lg w-36">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(null);
                  navigate(`/teams/${m.id}`);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#363146] hover:bg-gray-50 transition-colors">
                View Profile
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(null);
                  console.log("Deactivate", m.id);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#F04C4C] hover:bg-[#FFF5F5] transition-colors">
                Deactivate
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="w-full">
      <div className=" flex items-center justify-between gap-6 border-b border-[#EEEEF4] mb-6">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`w-[281px] pb-3 body-md text-center font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
              tab === t.value
                ? "text-[#3C329D] border-[#3C329D]"
                : "text-[#8B83A4] border-transparent"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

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
        <Button onClick={() => navigate("/teams/create")}>Add New Hire</Button>
      </div>

      {members.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[#514A68] font-medium text-base mb-1">
            No employees found
          </p>
          <p className="text-[#8B83A4] text-sm">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <Table
          data={members}
          columns={columns}
          keyExtractor={(m) => m.id}
          onClick={(m) => navigate(`/teams/${m.id}`)}
        />
      )}
    </div>
  );
};

export default TeamsPage;
