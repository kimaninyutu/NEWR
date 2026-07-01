import { format } from "date-fns";
import { Table } from "@/components/shared/table";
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

  const columns: Column<Invoice>[] = [
    { 
      header: "Invoice ID", 
      render: (item) => item.invoice_number || "Draft"
    },
    { 
      header: "Client Name", 
      render: (item) => item.client?.company_name || item.billing_info?.company_name || "Unknown"
    },
    { 
      header: "Date", 
      render: (item) => item.created_at ? format(new Date(item.created_at), "dd MMM, yyyy") : "—"
    },
    { 
      header: "Amount", 
      render: (item) => {
        if (!item.total) return "—";
        const num = parseFloat(item.total.amount);
        if (isNaN(num)) return "—";
        return new Intl.NumberFormat("en-NG", {
          style: "currency",
          currency: item.total.currency,
        }).format(num);
      }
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
    <div className="mt-8">
      <Table
        data={invoices}
        columns={columns}
        keyExtractor={(item) => item.invoice_id}
        onClick={(item) => {
          void navigate(`/invoices/${item.invoice_id}`);
        }}
      />
    </div>
  );
};
