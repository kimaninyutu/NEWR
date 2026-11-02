import { useEffect, useState } from "react";
import type { FieldValues, UseFormReset } from "react-hook-form";
import { hiringService } from "@/api/services/hiring.service";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { Hire } from "@/utils/lib/types/hiring.types";

export function useHireDraft<T extends FieldValues>(
  draftId: string | undefined,
  businessId: string,
  reset: UseFormReset<T>,
  mapValues: (hire: Hire) => T,
  onLoaded?: (hire: Hire) => void,
) {
  const { showError } = useToast();
  const [isLoadingDraft, setIsLoadingDraft] = useState(!!draftId);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!draftId || !businessId) return;
    let ignore = false;
    const fetchDraft = async () => {
      setIsLoadingDraft(true);
      setError("");
      try {
        const response = await hiringService.getHire(draftId, businessId);
        if (!ignore) {
          reset(mapValues(response.data.data.hire));
          onLoaded?.(response.data.data.hire);
        }
      } catch (error) {
        if (!ignore) {
          setError(getErrorMessage(error));
          showError(getErrorMessage(error));
        }
      } finally {
        if (!ignore) setIsLoadingDraft(false);
      }
    };
    void fetchDraft();
    return () => {
      ignore = true;
    };
  }, [draftId, businessId, reset, mapValues, showError, onLoaded, revision]);
  return {
    loading: isLoadingDraft,
    error,
    retry: () => setRevision((value) => value + 1),
  };
}
