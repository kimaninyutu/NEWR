import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHires } from "../teams/hooks/use-hires";
import { useState } from "react";
import { useNavigate } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import Button from "@/components/shared/form/button";
import { Pagination } from "@/components/shared/pagination";
import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { OnboardingTable } from "./components/onboarding-table";
import { HireFilterModal } from "./components/hire-filter-modal";
import {
  EMPTY_HIRE_FILTERS,
  type HireFilterValues,
  type OnboardingFilter,
} from "./components/hire-filter.constants";
import type {
  HireCategory,
  HireStatus,
  HireRequiredAction,
} from "@/utils/lib/types/hiring.types";
import HiringFormProvider from "../teams/common/hiring-form-provider";
import { useHiringMetadata } from "../teams/hooks/hiring-form-context";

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
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${label} filter`}
      className="flex items-center justify-center hover:opacity-70 transition-opacity"
    >
      ×
    </button>
  </span>
);

const TeamsOnboarding = () => {
  const metadata = useHiringMetadata();
  const tabs: { label: string; value: HireCategory | "all" }[] = [
    { label: "All Hires", value: "all" },
    ...metadata.categories.flatMap((option) =>
      option.key === "direct_employee" ||
      option.key === "global_employee" ||
      option.key === "contractor"
        ? [{ label: option.label, value: option.key as HireCategory }]
        : [],
    ),
  ];
  const statusOptions = [
    { label: "All", value: "all" as const },
    ...metadata.statuses.map((option) => ({
      label: option.label,
      value: option.key as HireStatus,
    })),
  ];
  const onboardingOptions: { label: string; value: OnboardingFilter }[] = [
    { label: "All", value: "all" as const },
    ...metadata.onboarding_completion.flatMap((option) =>
      option.key === "true" || option.key === "false"
        ? [{ label: option.label, value: option.key as "true" | "false" }]
        : [],
    ),
  ];
  const requiredActionOptions = [
    { label: "All", value: "all" as const },
    ...metadata.required_actions.map((option) => ({
      label: option.label,
      value: option.key as HireRequiredAction,
    })),
  ];
  useDocumentTitle("Rolla Business - Onboarding");
  const navigate = useNavigate();

  const [tab, setTab] = useState<HireCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<HireFilterValues>(EMPTY_HIRE_FILTERS);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const {
    status: statusFilter,
    onboarding: onboardingFilter,
    requiredAction,
  } = filters;
  const hasActiveFilters =
    statusFilter !== "all" ||
    onboardingFilter !== "all" ||
    requiredAction !== "all";

  const debouncedSearch = useDebouncedValue(search, 400);

  const { businessId, hires, counts, totalPages, loading, error, refetch } =
    useHires({
      category: tab === "all" ? undefined : tab,
      status: statusFilter === "all" ? undefined : statusFilter,
      required_action: requiredAction === "all" ? undefined : requiredAction,
      onboarding_completed:
        onboardingFilter === "all" ? undefined : onboardingFilter === "true",
      search: debouncedSearch || undefined,
      page: currentPage,
      limit: 20,
    });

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
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => handleTabChange(t.value)}
            className={`w-[281px] pb-3 body-md text-center font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
              tab === t.value
                ? "text-[#3C329D] border-[#3C329D]"
                : "text-[#8B83A4] border-transparent"
            }`}
          >
            {t.label}
            {counts && ` (${t.value === "all" ? counts.all : counts[t.value]})`}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-full sm:w-[273px] h-10 rounded bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search hires"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full h-full text-sm text-[#514A68] focus:outline-none"
            />
          </div>

          {statusFilter !== "all" && (
            <FilterChip
              label={
                statusOptions.find((o) => o.value === statusFilter)?.label ??
                statusFilter
              }
              onRemove={() => handleRemoveFilter("status")}
            />
          )}
          {onboardingFilter !== "all" && (
            <FilterChip
              label={
                onboardingOptions.find((o) => o.value === onboardingFilter)
                  ?.label ?? onboardingFilter
              }
              onRemove={() => handleRemoveFilter("onboarding")}
            />
          )}
          {requiredAction !== "all" && (
            <FilterChip
              label={
                requiredActionOptions.find(
                  (option) => option.value === requiredAction,
                )?.label ?? requiredAction
              }
              onRemove={() => handleRemoveFilter("requiredAction")}
            />
          )}
          <button
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-2 h-10 px-4 rounded text-sm font-medium text-[#514A68] bg-[#EEEEF4] hover:bg-[#E4E4EE] transition-colors"
          >
            <FilterIcon />
            Filter
          </button>

          <HireFilterModal
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            values={filters}
            onApply={handleApplyFilters}
            statusOptions={statusOptions}
            onboardingOptions={onboardingOptions}
            requiredActionOptions={requiredActionOptions}
          />
        </div>
        <Button onClick={() => navigate(teamRoutes.create)}>
          Add New Hire
        </Button>
      </div>

      {error ? (
        <div role="alert" className="space-y-4 p-6">
          <p>{error}</p>
          <Button onClick={refetch}>Try again</Button>
        </div>
      ) : (
        <OnboardingTable
          hires={hires}
          loading={loading}
          isFiltered={!!search.trim() || hasActiveFilters}
          businessId={businessId}
          onActionComplete={refetch}
        />
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default function OnboardingBoard() {
  return (
    <HiringFormProvider loadingVariant="skeleton">
      <TeamsOnboarding />
    </HiringFormProvider>
  );
}
