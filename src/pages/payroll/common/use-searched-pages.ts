import { useState } from "react";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import { usePayrollRead } from "./use-payroll-read";

/**
 * A page of a payroll list (pay runs, payments), searched once typing stops
 * and filtered by status. A new search or filter starts from the first page.
 */
export function useSearchedPages<T>(resource: string, limit: number) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const filterKey = JSON.stringify([debouncedSearch, status]);
  const [paging, setPaging] = useState({ filterKey, page: 1 });
  const page = paging.filterKey === filterKey ? paging.page : 1;

  const read = usePayrollRead<T>(resource, {
    page,
    limit,
    search: debouncedSearch || undefined,
    status: status || undefined,
  });
  // The read drops its data while another page loads or after it fails: keep
  // the last page that arrived, so page numbers and summaries stay on screen.
  const [latest, setLatest] = useState<T>();
  if (read.data && read.data !== latest) setLatest(read.data);

  return {
    read,
    /** The last page that loaded, kept while the next one loads or if it fails. */
    latest,
    /** The page asked for, which may still be loading. */
    page,
    /** Also true while a search waits for typing to stop. */
    loading: read.loading || search.trim() !== debouncedSearch,
    filters: { search, status, onSearch: setSearch, onStatus: setStatus },
    setPage: (next: number) => setPaging({ filterKey, page: next }),
  };
}
