import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import Button from "@/components/shared/form/button";
import { Table, type Column } from "@/components/shared/table";
import { DotsIcon, FilterIcon, SearchIcon } from "@/components/shared/icons";
import {
  FAKE_ONBOARDING_HIRES,
  type OnboardingHire,
} from "@/data/onboarding-fake-data";
import type { MemberCategory } from "@/data/team-fake-data";

const STATUS_COLOR: Record<string, string> = {
  Draft: "text-[#8B83A4]",
  "In Progress": "text-[#3C329D]",
  "Yet to Start": "text-[#DA6D1F]",
  "Pending Review": "text-[#DA6D1F]",
  Onboarded: "text-[#078900]",
};

const TeamsOnboarding = () => {
  useDocumentTitle("Rolla Business - Onboarding");
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const tabs: {
    label: string;
    value: MemberCategory | "all";
    count: number;
  }[] = useMemo(
    () => [
      { label: "All Hires", value: "all", count: FAKE_ONBOARDING_HIRES.length },
      {
        label: "Direct Employees",
        value: "direct_employee",
        count: FAKE_ONBOARDING_HIRES.filter(
          (h) => h.category === "direct_employee",
        ).length,
      },
      {
        label: "Global Employees",
        value: "global_employee",
        count: FAKE_ONBOARDING_HIRES.filter(
          (h) => h.category === "global_employee",
        ).length,
      },
      {
        label: "Contractors",
        value: "contractor",
        count: FAKE_ONBOARDING_HIRES.filter((h) => h.category === "contractor")
          .length,
      },
    ],
    [],
  );

  const [tab, setTab] = useState<MemberCategory | "all">("all");

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hires = useMemo(() => {
    const query = search.trim().toLowerCase();
    return FAKE_ONBOARDING_HIRES.filter((h) => {
      const matchesTab = tab === "all" || h.category === tab;
      const matchesSearch = !query || h.name.toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [tab, search]);

  const columns: Column<OnboardingHire>[] = [
    { header: "Name", accessor: "name" },
    { header: "Employment Type", accessor: "employmentType" },
    {
      header: "Country",
      render: (h) => (
        <span className="flex items-center justify-center gap-1.5">
          {h.country}
        </span>
      ),
    },
    { header: "Start Date", accessor: "startDate" },
    {
      header: "Status",
      render: (h) => (
        <span
          className={`font-medium ${STATUS_COLOR[h.status] ?? "text-[#363146]"}`}>
          {h.status}
        </span>
      ),
    },
    {
      header: "Required Action",
      render: (h) =>
        h.actionable ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/onboarding/${h.id}`);
            }}
            className="text-[#3C329D] font-medium hover:underline">
            {h.requiredAction}
          </button>
        ) : (
          <span className="text-[#8B83A4]">{h.requiredAction}</span>
        ),
    },
    {
      header: "",
      render: (h) => (
        <div className="relative" ref={openMenuId === h.id ? menuRef : null}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId((prev) => (prev === h.id ? null : h.id));
            }}
            className="text-gray-400 hover:text-[#3C329D] transition-colors p-2">
            <DotsIcon />
          </button>
          {openMenuId === h.id && (
            <div className="absolute right-0 top-[calc(100%+2px)] z-50 bg-white border border-gray-200 rounded-lg shadow-lg w-36">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(null);
                  navigate(`/onboarding/${h.id}`);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#363146] hover:bg-gray-50 transition-colors">
                View Progress
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(null);
                  console.log("Cancel invite", h.id);
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#F04C4C] hover:bg-[#FFF5F5] transition-colors">
                Cancel Invite
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center gap-6 border-b border-[#EEEEF4] mb-6">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`w-[281px] pb-3 body-md text-center font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
              tab === t.value
                ? "text-[#3C329D] border-[#3C329D]"
                : "text-[#8B83A4] border-transparent"
            }`}>
            {t.label} ({t.count})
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

      {hires.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[#514A68] font-medium text-base mb-1">
            No hires found
          </p>
          <p className="text-[#8B83A4] text-sm">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <Table
          data={hires}
          columns={columns}
          keyExtractor={(h) => h.id}
          onClick={(h) => navigate(`/onboarding/${h.id}`)}
        />
      )}
    </div>
  );
};

export default TeamsOnboarding;
