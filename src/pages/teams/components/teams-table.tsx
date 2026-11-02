import { teamRoutes, getTeamMemberPath } from "@/utils/lib/hiring-navigation";
import { useNavigate } from "react-router";
import { Country } from "country-state-city";
import { ResponsiveList } from "@/components/shared/responsive-list";
import type { Column } from "@/components/shared/table";
import Button from "@/components/shared/form/button";
import { humanizeKey } from "@/utils/utils";
import { getHireFormPath } from "@/utils/lib/hiring-navigation";
import type { Hire } from "@/utils/lib/types/hiring.types";
import HireActionMenu from "../common/hire-action-menu";
import { useHiringMetadata } from "../hooks/hiring-form-context";

// Drafts are excluded from this roster's query today, but guard anyway in
// case that filter is ever relaxed — a draft has no profile page to show.
const getNavigatePath = (hire: Hire) =>
  hire.status === "draft"
    ? getHireFormPath(hire)
    : getTeamMemberPath(hire.hire_id);

interface TeamsTableProps {
  hires: Hire[];
  loading: boolean;
  isFiltered?: boolean;
  onDeactivate: (hire: Hire) => void;
}

export const TeamsTable = ({
  hires,
  loading,
  isFiltered,
  onDeactivate,
}: TeamsTableProps) => {
  const navigate = useNavigate();
  const metadata = useHiringMetadata();

  const getCountryName = (item: Hire) =>
    Country.getCountryByCode(item.country ?? "")?.name ?? item.country;
  const employmentType = (item: Hire) =>
    metadata.employment_types.find(
      (option) => option.key === item.employment_type,
    )?.label ??
    metadata.categories.find((option) => option.key === item.category)?.label ??
    humanizeKey(item.employment_type);

  const getPayType = (item: Hire) =>
    [
      ...metadata.compensation_types,
      ...metadata.contract_types,
      ...metadata.pay_frequencies,
    ].find(
      (option) =>
        option.key ===
        (item.compensation?.type ??
          item.compensation?.contract_type ??
          item.compensation?.pay_frequency),
    )?.label ?? humanizeKey(item.compensation?.pay_frequency);

  const columns: Column<Hire>[] = [
    { header: "Name", accessor: "full_name" },
    {
      header: "Employment Type",
      render: employmentType,
    },
    {
      header: "Country",
      render: (item) => (
        <span className="flex items-center justify-center gap-1.5">
          {getCountryName(item)}
        </span>
      ),
    },
    { header: "Currency", render: (item) => item.compensation?.currency },
    { header: "Pay Type", render: getPayType },
    { header: "Role", accessor: "job_title" },
    {
      header: "",
      render: (item) => (
        <HireActionMenu
          label={`Actions for ${item.full_name ?? "team member"}`}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(getNavigatePath(item));
            }}
            className="w-full text-left px-4 py-2 text-sm text-[#363146] hover:bg-gray-50 transition-colors"
          >
            View Profile
          </button>
          {item.status === "active" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeactivate(item);
              }}
              className="w-full text-left px-4 py-2 text-sm text-[#F04C4C] hover:bg-[#FFF5F5] transition-colors"
            >
              Deactivate
            </button>
          )}
        </HireActionMenu>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-3 mt-8">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 rounded bg-[#F3F4F6] animate-pulse" />
        ))}
      </div>
    );
  }

  if (hires.length === 0) {
    if (isFiltered) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center mt-8">
          <p className="text-[#514A68] font-medium text-base mb-1">
            No results found
          </p>
          <p className="text-[#8B83A4] text-sm">
            Try adjusting your search or filters
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-3 flex flex-col items-center justify-center py-16 text-center mt-8">
        <img src="/assets/teams-icon.svg" />
        <h5 className="h5">Add New Hire to Rolla</h5>
        <p className="text-[#363146] text-sm max-w-[280px] text-start">
          New team members will appear here when they are done with their
          onboarding
        </p>

        <Button
          className="mt-5"
          size="SMALL"
          onClick={() => navigate(teamRoutes.create)}
        >
          Add New Hire
        </Button>
      </div>
    );
  }

  return (
    <ResponsiveList
      data={hires}
      columns={columns}
      keyExtractor={(item) => item.hire_id}
      onRowClick={(item) => navigate(getNavigatePath(item))}
      renderMobileCard={(item) => (
        <div className="py-4 space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Name</span>
            <span className="text-sm font-semibold text-[#363146]">
              {item.full_name}
            </span>
            <HireActionMenu
              label={`Actions for ${item.full_name ?? "team member"}`}
            >
              <button
                type="button"
                className="w-full px-3 py-2 text-left body-sm"
                onClick={() => navigate(getNavigatePath(item))}
              >
                View Profile
              </button>
              {item.status === "active" && (
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left body-sm text-red-500"
                  onClick={() => onDeactivate(item)}
                >
                  Deactivate
                </button>
              )}
            </HireActionMenu>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Employment Type</span>
            <span className="text-sm text-[#363146]">
              {employmentType(item)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Country</span>
            <span className="text-sm text-[#363146]">
              {getCountryName(item)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Currency</span>
            <span className="text-sm text-[#363146]">
              {item.compensation?.currency}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Pay Type</span>
            <span className="text-sm text-[#363146]">{getPayType(item)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Role</span>
            <span className="text-sm text-[#363146]">{item.job_title}</span>
          </div>
          <button
            onClick={() => navigate(getNavigatePath(item))}
            className="w-full mt-1 py-2 border border-gray-200 rounded-lg text-sm text-[#363146] hover:bg-gray-50 transition-colors"
          >
            View Profile
          </button>
        </div>
      )}
    />
  );
};
