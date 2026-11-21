import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { contractorBillsService } from "@/api/services/contractor-bills.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { billError } from "./bill-error";

export function useContractorRead<T>(
  resource: string,
  params: Record<string, string | number | undefined> = {},
) {
  const businessId = useSelector(selectBusinessId);
  const [revision, setRevision] = useState(0);
  const query = JSON.stringify(params);
  const key = JSON.stringify([businessId, resource, query, revision]);
  const [result, setResult] = useState<{
    key: string;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    contractorBillsService
      .read<T>(resource, businessId, JSON.parse(query))
      .then(
        ({ data }) => {
          if (!cancelled) setResult({ key, data: data.data });
        },
        (failure) => {
          if (!cancelled) setResult({ key, error: billError(failure) });
        },
      );
    return () => {
      cancelled = true;
    };
  }, [businessId, resource, query, key]);
  const current = result?.key === key ? result : undefined;
  return {
    businessId,
    data: current?.data,
    error: businessId
      ? current?.error
      : "Select a business to view contractor bills.",
    loading: !!businessId && !current,
    reload: () => setRevision((value) => value + 1),
  };
}
