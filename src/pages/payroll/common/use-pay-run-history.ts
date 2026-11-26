import { useState } from "react";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import type { PayrollRunsPage } from "@/utils/lib/types/payroll.types";
import { usePayrollRead } from "./use-payroll-read";

/**
 * A page of the pay run history, searched once typing stops and filtered by
 * status. A new search or filter starts again from the first page.
 */
export function usePayRunHistory(limit: number) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const filterKey = JSON.stringify([debouncedSearch, status]);
  const [paging, setPaging] = useState({ filterKey, page: 1 });
  const page = paging.filterKey === filterKey ? paging.page : 1;

  const runs = usePayrollRead<PayrollRunsPage>("runs", {
    page,
    limit,
    search: debouncedSearch || undefined,
    status: status || undefined,
  });

  return {
    runs,
    /** Also true while a search waits for typing to stop. */
    loading: runs.loading || search.trim() !== debouncedSearch,
    filters: { search, status, onSearch: setSearch, onStatus: setStatus },
    setPage: (next: number) => setPaging({ filterKey, page: next }),
  };
}
