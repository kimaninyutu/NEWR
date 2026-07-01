import { useNavigate } from "react-router";
import CardWrapper from "./components/card-wrapper";
import FilterBar, { type InvoiceFilters } from "./components/filter-bar";
import { InvoiceTable } from "./components/invoice-table";
import { Pagination } from "../../../components/shared/pagination";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { invoiceService } from "@/api/services/invoice.services";
import type { Invoice, InvoiceStats } from "@/utils/lib/types/invoice.types";

export const InvoiceBusiness = () => {
  const businessId = useSelector(selectBusinessId) as string;
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stats, setStats] = useState<InvoiceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<InvoiceFilters>({});
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchInvoices = async () => {
      if (!businessId) return;
      setLoading(true);
      try {
        const res = await invoiceService.listInvoices(businessId, {
          page: currentPage,
          limit: 20,
          ...filters,
        });
        if (!ignore) {
          const { invoices: list, stats: apiStats, pagination } = res.data.data;
          setInvoices(list);
          setStats(apiStats);
          setTotalPages(Math.ceil(pagination.total / pagination.limit) || 1);
        }
      } catch (err) {
        if (!ignore) console.error("Failed to fetch invoices:", err);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void fetchInvoices();

    return () => {
      ignore = true;
    };
  }, [businessId, currentPage, filters]);

  const handleFilter = (newFilters: InvoiceFilters) => {
    setCurrentPage(1);
    setFilters(newFilters);
  };

  const filteredInvoices = searchQuery.trim()
    ? invoices.filter((inv) => {
        const q = searchQuery.toLowerCase();
        return (
          inv.invoice_number?.toLowerCase().includes(q) ||
          inv.client?.company_name?.toLowerCase().includes(q) ||
          inv.client?.email?.toLowerCase().includes(q)
        );
      })
    : invoices;

  return (
    <div className="py-8">
      <CardWrapper stats={stats} loading={loading} />

      <div className="bg-white mt-8 p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <FilterBar onFilter={handleFilter} onSearch={setSearchQuery} />
          <button
            className="bg-[#3C329D] px-3 py-[7px] text-white text-semibold text-base rounded"
            onClick={() => navigate("/invoices/create")}
          >
            Create New Invoice
          </button>
        </div>
        <InvoiceTable
          invoices={filteredInvoices}
          loading={loading}
          isFiltered={!!(searchQuery.trim() || filters.status || filters.date_from || filters.date_to)}
        />
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};
