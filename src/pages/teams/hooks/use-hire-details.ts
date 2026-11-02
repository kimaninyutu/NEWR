import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { hiringService } from "@/api/services/hiring.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { Hire } from "@/utils/lib/types/hiring.types";

export function useHireDetails(id?: string) {
  const businessId = useSelector(selectBusinessId) as string;
  const { showError } = useToast();
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify([id, businessId, revision]);
  const [result, setResult] = useState<{
    key: string;
    hire: Hire | null;
    error?: string;
  }>();
  const replaceHire = useCallback(
    (hire: Hire) => setResult({ key, hire }),
    [key],
  );
  useEffect(() => {
    let ignore = false;
    const fetchHire = async () => {
      if (!id || !businessId) return;
      try {
        const response = await hiringService.getHire(id, businessId);
        if (!ignore) setResult({ key, hire: response.data.data.hire });
      } catch (error) {
        if (!ignore) {
          setResult({ key, hire: null, error: getErrorMessage(error) });
          showError(getErrorMessage(error));
        }
      }
    };
    void fetchHire();
    return () => {
      ignore = true;
    };
  }, [id, businessId, showError, key]);
  const current = result?.key === key ? result : undefined;
  const hire = current?.hire;
  useEffect(() => {
    if (!hire) return;
    const expirations = [
      ...(hire.submitted_documents ?? []).map(
        (document) => document.download_url_expires_at,
      ),
      ...(hire.onboarding_documents ?? []).map(
        (document) => document.download_url_expires_at,
      ),
      ...(hire.documents ?? []).map(
        (document) => document.download_url_expires_at,
      ),
    ]
      .flatMap((expires) => (expires ? [new Date(expires).getTime()] : []))
      .filter((expires) => expires > Date.now());
    if (!expirations.length) return;
    let cancelled = false;
    const timer = setTimeout(
      async () => {
        try {
          const response = await hiringService.getHire(
            hire.hire_id,
            businessId,
          );
          if (!cancelled) replaceHire(response.data.data.hire);
        } catch (error) {
          if (!cancelled) showError(getErrorMessage(error));
        }
      },
      Math.max(1000, Math.min(...expirations) - Date.now() - 5000),
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [hire, businessId, replaceHire, showError]);
  return {
    hire: current?.hire ?? null,
    loading: !!id && !current,
    error: current?.error,
    businessId,
    replaceHire,
    refetch: () => setRevision((value) => value + 1),
  };
}
