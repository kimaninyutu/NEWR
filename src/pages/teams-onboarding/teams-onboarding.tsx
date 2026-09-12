import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import Button from "@/components/shared/form/button";
import { Pagination } from "@/components/shared/pagination";
import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { OnboardingTable } from "./components/onboarding-table";
import type {
  Hire,
  HireCategory,
  HiresCounts,
  HireStatus,
} from "@/utils/lib/types/hiring.types";

const TABS: { label: string; value: HireCategory | "all" }[] = [
  { label: "All Hires", value: "all" },
  { label: "Direct Employees", value: "direct_employee" },
  { label: "Global Employees", value: "global_employee" },
  { label: "Contractors", value: "contractor" },
];

type OnboardingFilter = "all" | "true" | "false";

const STATUS_OPTIONS: { label: string; value: HireStatus | "all" }[] = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Submitted", value: "submitted" },
];

const ONBOARDING_OPTIONS: { label: string; value: OnboardingFilter }[] = [
  { label: "All", value: "all" },
  { label: "Onboarding completed", value: "true" },
  { label: "Onboarding incomplete", value: "false" },
];

const TeamsOnboarding = () => {
  useDocumentTitle("Rolla Business - Onboarding");
  const navigate = useNavigate();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;

  const [tab, setTab] = useState<HireCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<HireStatus | "all">("all");
  const [onboardingFilter, setOnboardingFilter] =
    useState<OnboardingFilter>("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hires, setHires] = useState<Hire[]>([]);
  const [counts, setCounts] = useState<HiresCounts | null>(null);
  const [loading, setLoading] = useState(true);

  const filterRef = useRef<HTMLDivElement>(null);
  const hasActiveFilters = statusFilter !== "all" || onboardingFilter !== "all";

  const debouncedSearch = useDebouncedValue(search, 400);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchHires = useCallback(
    async (signal?: { ignore: boolean }) => {
      if (!businessId) return;
      setLoading(true);
      try {
        const res = await hiringService.listHires(
          {
            category: tab === "all" ? undefined : tab,
            status: statusFilter === "all" ? undefined : statusFilter,
            onboarding_completed:
              onboardingFilter === "all"
                ? undefined
                : onboardingFilter === "true",
            search: debouncedSearch || undefined,
            page: currentPage,
            limit: 20,
          },
          businessId,
        );
        if (!signal?.ignore) {
          const { hires: list, counts: apiCounts, pagination } = res.data.data;
          setHires(list);
          setCounts(apiCounts);
          setTotalPages(Math.ceil(pagination.total / pagination.limit) || 1);
        }
      } catch (err) {
        if (!signal?.ignore) {
          console.error("Failed to fetch hires:", err);
          showError(getErrorMessage(err));
        }
      } finally {
        if (!signal?.ignore) setLoading(false);
      }
    },
    [
      businessId,
      tab,
      statusFilter,
      onboardingFilter,
      debouncedSearch,
      currentPage,
      showError,
    ],
  );

  useEffect(() => {
    const signal = { ignore: false };
    void fetchHires(signal);
    return () => {
      signal.ignore = true;
    };
  }, [fetchHires]);

  const handleTabChange = (value: HireCategory | "all") => {
    setCurrentPage(1);
    setTab(value);
  };

  const handleSearchChange = (value: string) => {
    setCurrentPage(1);
    setSearch(value);
  };

  const handleStatusFilterChange = (value: HireStatus | "all") => {
    setCurrentPage(1);
    setStatusFilter(value);
  };

  const handleOnboardingFilterChange = (value: OnboardingFilter) => {
    setCurrentPage(1);
    setOnboardingFilter(value);
  };

  const handleClearFilters = () => {
    setCurrentPage(1);
    setStatusFilter("all");
    setOnboardingFilter("all");
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-6 border-b border-[#EEEEF4] mb-6">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => handleTabChange(t.value)}
            className={`w-[281px] pb-3 body-md text-center font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
              tab === t.value
                ? "text-[#3C329D] border-[#3C329D]"
                : "text-[#8B83A4] border-transparent"
            }`}>
            {t.label}
            {counts &&
              ` (${t.value === "all" ? counts.all : counts[t.value]})`}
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
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full h-full text-sm text-[#514A68] focus:outline-none"
            />
          </div>
          <div className="relative" ref={filterRef}>
            <button
              onClick={() => setIsFilterOpen((prev) => !prev)}
              className={`flex items-center gap-2 h-10 px-4 rounded text-sm font-medium transition-colors ${
                hasActiveFilters
                  ? "text-[#3C329D] bg-[#EDEBFB]"
                  : "text-[#514A68] bg-[#EEEEF4] hover:bg-[#E4E4EE]"
              }`}>
              <FilterIcon />
              Filter
              {hasActiveFilters && (
                <span className="w-4 h-4 rounded-full bg-[#3C329D] text-white text-[10px] leading-4 font-semibold">
                  {[statusFilter !== "all", onboardingFilter !== "all"].filter(
                    Boolean,
                  ).length}
                </span>
              )}
            </button>
            {isFilterOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-50 bg-white border border-[#EEEEF4] rounded-xl shadow-[0_8px_24px_rgba(54,49,70,0.12)] w-72 overflow-hidden">
                <div className="p-4 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[#8B83A4] uppercase tracking-wide mb-2.5">
                      Status
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => handleStatusFilterChange(opt.value)}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                            statusFilter === opt.value
                              ? "bg-[#3C329D] text-white"
                              : "bg-[#F8FAFC] text-[#514A68] hover:bg-[#EEEEF4]"
                          }`}>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#8B83A4] uppercase tracking-wide mb-2.5">
                      Onboarding
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ONBOARDING_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() =>
                            handleOnboardingFilterChange(opt.value)
                          }
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                            onboardingFilter === opt.value
                              ? "bg-[#3C329D] text-white"
                              : "bg-[#F8FAFC] text-[#514A68] hover:bg-[#EEEEF4]"
                          }`}>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between px-4 py-3 border-t border-[#EEEEF4] bg-[#FAFAFC]">
                  <button
                    onClick={handleClearFilters}
                    disabled={!hasActiveFilters}
                    className="text-sm font-medium text-[#8B83A4] hover:text-[#3C329D] transition-colors disabled:opacity-40 disabled:hover:text-[#8B83A4] disabled:cursor-not-allowed">
                    Clear filters
                  </button>
                  <Button size="SMALL" onClick={() => setIsFilterOpen(false)}>
                    Done
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
        <Button onClick={() => navigate("/teams/create")}>Add New Hire</Button>
      </div>

      <OnboardingTable
        hires={hires}
        loading={loading}
        isFiltered={!!search.trim() || hasActiveFilters}
        businessId={businessId}
        onActionComplete={() => void fetchHires()}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default TeamsOnboarding;
