import { teamRoutes } from "@/utils/lib/hiring-navigation";
import { useHires } from "./hooks/use-hires";
import { useState } from "react";
import { useNavigate } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import Button from "@/components/shared/form/button";
import { Pagination } from "@/components/shared/pagination";
import { SearchIcon } from "@/components/shared/icons";
import { TeamsTable } from "./components/teams-table";
import HiringFormProvider from "./common/hiring-form-provider";
import TerminateHireDialog from "./member/components/terminate-hire-dialog";
import type { Hire } from "@/utils/lib/types/hiring.types";

const TeamsPage = () => {
  useDocumentTitle("Rolla Business - Teams");
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [terminating, setTerminating] = useState<Hire | null>(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const { hires, totalPages, loading, error, refetch, businessId } = useHires({
    onboarding_completed: true,
    search: debouncedSearch || undefined,
    page: currentPage,
    limit: 20,
  });

  const handleSearchChange = (value: string) => {
    setCurrentPage(1);
    setSearch(value);
  };

  // On a genuinely empty, unfiltered roster, TeamsTable renders its own
  // centered empty state with an "Add New Hire" CTA — showing the header
  // search bar/button and pagination on top of that just duplicates the
  // button and offers controls with nothing to act on.
  const hasNothingToShow =
    !loading && !error && hires.length === 0 && !search.trim();

  return (
    <div className="w-full">
      {!hasNothingToShow && (
        <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
          <div className="w-full sm:w-[273px] h-10 rounded bg-white border border-[#EEEEF4] flex items-center gap-2 px-3">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search team members"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full h-full text-sm text-[#514A68] focus:outline-none"
            />
          </div>
          <Button onClick={() => navigate(teamRoutes.create)}>
            Add New Hire
          </Button>
        </div>
      )}

      {error ? (
        <div role="alert" className="space-y-4 p-6">
          <p>{error}</p>
          <Button onClick={refetch}>Try again</Button>
        </div>
      ) : (
        <TeamsTable
          hires={hires}
          loading={loading}
          isFiltered={!!search.trim()}
          onDeactivate={setTerminating}
        />
      )}
      {terminating && (
        <TerminateHireDialog
          hire={terminating}
          businessId={businessId}
          onClose={() => setTerminating(null)}
          onComplete={() => {
            setTerminating(null);
            refetch();
          }}
        />
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default function TeamRosterPage() {
  return (
    <HiringFormProvider loadingVariant="skeleton">
      <TeamsPage />
    </HiringFormProvider>
  );
}
