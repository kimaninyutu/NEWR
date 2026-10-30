import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type {
  Hire,
  HiresCounts,
  ListHiresQuery,
} from "@/utils/lib/types/hiring.types";

export function useHires({
  category,
  status,
  required_action,
  onboarding_completed,
  search,
  page,
  limit,
}: ListHiresQuery) {
  const businessId = useSelector(selectBusinessId) as string;
  const { showError } = useToast();
  const [hires, setHires] = useState<Hire[]>([]);
  const [counts, setCounts] = useState<HiresCounts | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    if (!businessId) return;
    let ignore = false;
    const fetchHires = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await hiringService.listHires(
          {
            category,
            status,
            required_action,
            onboarding_completed,
            search,
            page,
            limit,
          },
          businessId,
        );
        if (!ignore) {
          const data = response.data.data;
          setHires(data.hires);
          setCounts(data.counts);
          setTotalPages(
            Math.ceil(data.pagination.total / data.pagination.limit) || 1,
          );
        }
      } catch (error) {
        if (!ignore) {
          console.error("Failed to fetch hires:", error);
          setError(getErrorMessage(error));
          setHires([]);
          setCounts(null);
          setTotalPages(1);
          showError(getErrorMessage(error));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    void fetchHires();
    return () => {
      ignore = true;
    };
  }, [
    businessId,
    category,
    status,
    required_action,
    onboarding_completed,
    search,
    page,
    limit,
    refreshKey,
    showError,
  ]);
  const refetch = () => setRefreshKey((current) => current + 1);
  return { businessId, hires, counts, totalPages, loading, error, refetch };
}
