import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { Hire } from "@/utils/lib/types/hiring.types";

export function useHireDetails(id?: string) {
  const businessId = useSelector(selectBusinessId) as string;
  const { showError } = useToast();
  const [hire, setHire] = useState<Hire | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let ignore = false;
    const fetchHire = async () => {
      if (!id || !businessId) return;
      setLoading(true);
      try {
        const response = await hiringService.getHire(id, businessId);
        if (!ignore) setHire(response.data.data.hire);
      } catch (error) {
        if (!ignore) {
          setHire(null);
          showError(getErrorMessage(error));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    void fetchHire();
    return () => {
      ignore = true;
    };
  }, [id, businessId, showError]);
  return { hire, loading, businessId };
}
