import { useCallback, useEffect, useState } from "react";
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
import { HireFilterModal } from "./components/hire-filter-modal";
import {
  EMPTY_HIRE_FILTERS,
  STATUS_OPTIONS,
  ONBOARDING_OPTIONS,
  type HireFilterValues,
} from "./components/hire-filter.constants";
import type {
  Hire,
  HireCategory,
  HireMetadata,
  HiresCounts,
} from "@/utils/lib/types/hiring.types";

const TABS: { label: string; value: HireCategory | "all" }[] = [
  { label: "All Hires", value: "all" },
  { label: "Direct Employees", value: "direct_employee" },
  { label: "Global Employees", value: "global_employee" },
  { label: "Contractors", value: "contractor" },
];

const FilterChip = ({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) => (
  <span className="flex items-center justify-center gap-2 h-10 p-2 rounded bg-[#EEEEF4] text-sm font-medium text-[#363146]">
    {label}
    <button
      onClick={onRemove}
      className="flex items-center justify-center hover:opacity-70 transition-opacity">
     
    </button>
  </span>
);

const TeamsOnboarding = () => {
  useDocumentTitle("Rolla Business - Onboarding");
  const navigate = useNavigate();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;

  const [tab, setTab] = useState<HireCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<HireFilterValues>(EMPTY_HIRE_FILTERS);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [metadata, setMetadata] = useState<HireMetadata | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hires, setHires] = useState<Hire[]>([]);
  const [counts, setCounts] = useState<HiresCounts | null>(null);
  const [loading, setLoading] = useState(true);

  const { status: statusFilter, onboarding: onboardingFilter, employmentType: employmentTypeFilter, workType: workTypeFilter } = filters;
  const hasActiveFilters =
    statusFilter !== "all" ||
    onboardingFilter !== "all" ||
    employmentTypeFilter !== "all" ||
    workTypeFilter !== "all";

  const debouncedSearch = useDebouncedValue(search, 400);

  useEffect(() => {
    if (!businessId) return;
    hiringService
      .getMetadata(undefined, businessId)
      .then((res) => setMetadata(res.data.data))
      .catch(() => {});
  }, [businessId]);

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
            employment_type:
              employmentTypeFilter === "all" ? undefined : employmentTypeFilter,
            work_type: workTypeFilter === "all" ? undefined : workTypeFilter,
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
      employmentTypeFilter,
      workTypeFilter,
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

  const handleApplyFilters = (next: HireFilterValues) => {
    setCurrentPage(1);
    setFilters(next);
  };

  const handleRemoveFilter = (key: keyof HireFilterValues) => {
    setCurrentPage(1);
    setFilters((prev) => ({ ...prev, [key]: EMPTY_HIRE_FILTERS[key] }));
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
        <div className="flex items-center gap-2.5 flex-wrap">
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

          {statusFilter !== "all" && (
            <FilterChip
              label={
                STATUS_OPTIONS.find((o) => o.value === statusFilter)!.label
              }
              onRemove={() => handleRemoveFilter("status")}
            />
          )}
          {onboardingFilter !== "all" && (
            <FilterChip
              label={
                ONBOARDING_OPTIONS.find((o) => o.value === onboardingFilter)!
                  .label
              }
              onRemove={() => handleRemoveFilter("onboarding")}
            />
          )}
          {employmentTypeFilter !== "all" && (
            <FilterChip
              label={
                metadata?.employment_types.find(
                  (o) => o.key === employmentTypeFilter,
                )?.label ?? employmentTypeFilter
              }
              onRemove={() => handleRemoveFilter("employmentType")}
            />
          )}
          {workTypeFilter !== "all" && (
            <FilterChip
              label={
                metadata?.work_types.find((o) => o.key === workTypeFilter)
                  ?.label ?? workTypeFilter
              }
              onRemove={() => handleRemoveFilter("workType")}
            />
          )}

          <button
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-2 h-10 px-4 rounded text-sm font-medium text-[#514A68] bg-[#EEEEF4] hover:bg-[#E4E4EE] transition-colors">
            <FilterIcon />
            Filter
          </button>

          <HireFilterModal
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            values={filters}
            onApply={handleApplyFilters}
            employmentTypeOptions={metadata?.employment_types ?? []}
            workTypeOptions={metadata?.work_types ?? []}
          />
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
