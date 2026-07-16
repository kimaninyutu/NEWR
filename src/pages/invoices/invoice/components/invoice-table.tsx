import { format } from "date-fns";
import { ResponsiveList } from "@/components/shared/responsive-list";
import type { Column } from "@/components/shared/table";
import { useNavigate } from "react-router";
import type { Invoice } from "@/utils/lib/types/invoice.types";

interface InvoiceTableProps {
  invoices: Invoice[];
  loading: boolean;
  isFiltered?: boolean;
}

export const InvoiceTable = ({ invoices, loading, isFiltered }: InvoiceTableProps) => {
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "text-[#078900]";
      case "overdue":
        return "text-[#F04C4C]";
      case "sent":
        return "text-[#3C329D]";
      case "draft":
        return "text-[#363146]";
      case "void":
        return "text-[#8B83A4]";
      default:
        return "text-[#363146]";
    }
  };

  const getClientName = (item: Invoice) =>
    item.client?.company_name || item.billing_info?.company_name || "Unknown";

  const getDate = (item: Invoice) =>
    item.created_at ? format(new Date(item.created_at), "dd/MM/yyyy") : "—";

  const getAmount = (item: Invoice) => {
    if (!item.total) return "—";
    const num = parseFloat(item.total.amount);
    if (isNaN(num)) return "—";
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: item.total.currency,
    }).format(num);
  };

  const columns: Column<Invoice>[] = [
    {
      header: "Invoice ID",
      render: (item) => item.invoice_number || "Draft"
    },
    {
      header: "Client Name",
      render: getClientName,
    },
    {
      header: "Date",
      render: getDate,
    },
    {
      header: "Amount",
      render: getAmount,
    },
    {
      header: "Status",
      render: (item) => (
        <span className={`font-medium capitalize ${getStatusColor(item.display_status)}`}>
          {item.display_status}
        </span>
      ),
    },
    {
      header: "",
      render: () => (
        <button className="text-gray-600 hover:text-[#3C329D] font-medium transition-colors">
          View
        </button>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-3 mt-8">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 rounded bg-[#F3F4F6] animate-pulse" />
        ))}
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center mt-8">
        <p className="text-[#514A68] font-medium text-base mb-1">
          {isFiltered ? "No results found" : "No invoices yet"}
        </p>
        <p className="text-[#8B83A4] text-sm">
          {isFiltered
            ? "Try adjusting your search or filters"
            : "Create your first invoice to get started"}
        </p>
      </div>
    );
  }

  return (
    <ResponsiveList
      data={invoices}
      columns={columns}
      keyExtractor={(item) => item.invoice_id}
      onRowClick={(item) => navigate(`/invoices/${item.invoice_id}`)}
      renderMobileCard={(item) => (
        <div className="py-4 space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Invoice ID</span>
            <span className="text-sm font-semibold text-[#363146]">
              {item.invoice_number || "Draft"}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Client</span>
            <span className="text-sm text-[#363146]">{getClientName(item)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Date</span>
            <span className="text-sm text-[#363146]">{getDate(item)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Amount</span>
            <span className="text-sm text-[#363146]">{getAmount(item)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#8B83A4]">Status</span>
            <span
              className={`text-sm font-medium capitalize ${getStatusColor(item.display_status)}`}
            >
              {item.display_status}
            </span>
          </div>
          <button
            onClick={() => navigate(`/invoices/${item.invoice_id}`)}
            className="w-full mt-1 py-2 border border-gray-200 rounded-lg text-sm text-[#363146] hover:bg-gray-50 transition-colors"
          >
            View
          </button>
        </div>
      )}
    />
  );
};
