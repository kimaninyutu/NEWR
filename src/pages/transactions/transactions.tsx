import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { transactionService } from "@/api/services/transaction.service";
import type {
  Transaction,
  TransactionCurrency,
  TransactionFilterType,
  TransactionMetadata,
  TransactionPagination,
  TransactionStatus,
} from "@/utils/lib/types/transaction.types";
import { Pagination } from "@/components/shared/pagination";
import FilterBar, { type TransactionFilters } from "./components/filter-bar";
import TransactionTable from "./components/transaction-table";
import TransactionDetailModal from "./components/transaction-detail-modal";

const DEFAULT_FILTERS: TransactionFilters = {
  type: "all",
  status: "all",
  currency: "all",
  dateFrom: "",
  dateTo: "",
};

const Transactions = () => {
  useDocumentTitle("Rolla Business - Transactions");
  const businessId = useSelector(selectBusinessId) as string;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<TransactionPagination | null>(
    null,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryIndex, setRetryIndex] = useState(0);
  const [metadata, setMetadata] = useState<TransactionMetadata | null>(null);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  useEffect(() => {
    if (!businessId) return;
    transactionService
      .getTransactionMetadata(undefined, businessId)
      .then((res) => setMetadata(res.data.data))
      .catch((err) => console.error("Failed to load transaction metadata:", err));
  }, [businessId]);

  useEffect(() => {
    if (!businessId) return;
    let ignore = false;

    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await transactionService.getTransactions(
          {
            page: currentPage,
            limit: 20,
            type:
              filters.type !== "all"
                ? (filters.type as TransactionFilterType)
                : undefined,
            status:
              filters.status !== "all"
                ? (filters.status as TransactionStatus)
                : undefined,
            currency:
              filters.currency !== "all"
                ? (filters.currency as TransactionCurrency)
                : undefined,
            start_date: filters.dateFrom || undefined,
            end_date: filters.dateTo || undefined,
          },
          businessId,
        );
        if (!ignore) {
          const { results, pagination: page } = res.data.data;
          setTransactions(results);
          setPagination(page);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch transactions:", err);
          setTransactions([]);
          setPagination(null);
          setError("Failed to load transactions. Please try again.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void fetchTransactions();

    return () => {
      ignore = true;
    };
  }, [businessId, currentPage, filters, retryIndex]);

  const handleFilterChange = (next: TransactionFilters) => {
    setCurrentPage(1);
    setFilters(next);
  };

  const handleRetry = () => setRetryIndex((i) => i + 1);

  return (
    <div className="w-full">
      <div className="mb-8">
        <div className="w-full flex justify-between items-center">
          <h1 className="h5 font-semibold text-(--color-text-heading) mb-2">
            Transaction History
          </h1>
        </div>
        <span className="body-md text-(--color-text-caption)">
          View your transaction history and manage your funds.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-10 mt-7.5 sm:mt-10">
        <div className="lg:col-span-6 rounded-sm border border-(--color-surface-page) bg-white p-6">
          <FilterBar
            metadata={metadata}
            filters={filters}
            onChange={handleFilterChange}
          />

          <div className="mt-4">
            {error && !loading ? (
              <div className="text-center py-10">
                <p className="body-sm text-(--color-text-body)">{error}</p>
                <button
                  onClick={handleRetry}
                  className="mt-3 px-4 py-2 border border-gray-200 rounded-lg body-sm text-(--color-text-body) hover:bg-gray-50 transition-colors">
                  Retry
                </button>
              </div>
            ) : (
              <TransactionTable
                transactions={transactions}
                loading={loading}
                onSelect={setSelectedTransaction}
              />
            )}
          </div>
        </div>
      </div>

      {pagination && pagination.pages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={pagination.pages}
          onPageChange={setCurrentPage}
        />
      )}

      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
};

export default Transactions;
