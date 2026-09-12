import { useEffect, useState } from "react";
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
import { SearchIcon } from "@/components/shared/icons";
import { TeamsTable } from "./components/teams-table";
import type { Hire } from "@/utils/lib/types/hiring.types";

const TeamsPage = () => {
  useDocumentTitle("Rolla Business - Teams");
  const navigate = useNavigate();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId) as string;

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hires, setHires] = useState<Hire[]>([]);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebouncedValue(search, 400);

  useEffect(() => {
    let ignore = false;

    const fetchHires = async () => {
      if (!businessId) return;
      setLoading(true);
      try {
        const res = await hiringService.listHires(
          {
            onboarding_completed: true,
            search: debouncedSearch || undefined,
            page: currentPage,
            limit: 20,
          },
          businessId,
        );
        if (!ignore) {
          const { hires: list, pagination } = res.data.data;
          setHires(list);
          setTotalPages(Math.ceil(pagination.total / pagination.limit) || 1);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch hires:", err);
          showError(getErrorMessage(err));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void fetchHires();

    return () => {
      ignore = true;
    };
  }, [businessId, debouncedSearch, currentPage, showError]);

  const handleSearchChange = (value: string) => {
    setCurrentPage(1);
    setSearch(value);
  };

  // On a genuinely empty, unfiltered roster, TeamsTable renders its own
  // centered empty state with an "Add New Hire" CTA — showing the header
  // search bar/button and pagination on top of that just duplicates the
  // button and offers controls with nothing to act on.
  const hasNothingToShow = !loading && hires.length === 0 && !search.trim();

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
          <Button onClick={() => navigate("/teams/create")}>
            Add New Hire
          </Button>
        </div>
      )}

      <TeamsTable
        hires={hires}
        loading={loading}
        isFiltered={!!search.trim()}
      />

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

export default TeamsPage;
