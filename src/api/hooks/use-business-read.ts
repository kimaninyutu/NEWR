import { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import type { ApiEnvelope } from "@/utils/lib/types/api.types";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { apiError } from "./api-error";

export type ReadParams = Record<string, string | number | undefined>;

/** No answer, or a server error: unlike a refusal (4xx), trying again may work. */
/** No answer, a server error, or rate limited (429): the same read can succeed later. */
const isRetryable = (failure: unknown) =>
  axios.isAxiosError(failure) &&
  (!failure.response || failure.response.status >= 500 || failure.response.status === 429);

/** A feature service's GET, scoped to the selected business. */
export type BusinessReader = <T>(
  resource: string,
  businessId: string,
  params?: ReadParams,
) => Promise<{ data: ApiEnvelope<T> }>;

/**
 * Reads `resource` for the selected business, re-reading when the business,
 * resource or params change, or when `reload()` is called. A response for an
 * older key is dropped, so a slow earlier request never overwrites a newer one.
 * A null `resource` reads nothing (for data that depends on another read).
 */
export function useBusinessRead<T>(
  read: BusinessReader,
  resource: string | null,
  params: ReadParams = {},
  noBusinessMessage = "Select a business to continue.",
) {
  const businessId = useSelector(selectBusinessId);
  const [revision, setRevision] = useState(0);
  const query = JSON.stringify(params);
  const key = JSON.stringify([businessId, resource, query, revision]);
  const [result, setResult] = useState<{
    key: string;
    data?: T;
    error?: string;
    retryable?: boolean;
  }>();
  useEffect(() => {
    if (!businessId || resource === null) return;
    let cancelled = false;
    read<T>(resource, businessId, JSON.parse(query)).then(
      ({ data }) => {
        if (!cancelled) setResult({ key, data: data.data });
      },
      (failure) => {
        if (!cancelled)
          setResult({ key, error: apiError(failure), retryable: isRetryable(failure) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [read, businessId, resource, query, key]);
  const current = result?.key === key ? result : undefined;
  return {
    businessId,
    data: current?.data,
    error: businessId ? current?.error : noBusinessMessage,
    loading: !!businessId && resource !== null && !current,
    /** The read failed for a reason a retry could fix: no answer, a server error or a rate limit. */
    retryable: !!current?.retryable,
    reload: () => setRevision((value) => value + 1),
  };
}
