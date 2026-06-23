import { Table } from "@/components/shared/table";
import type { Column } from "@/components/shared/table";
import { useNavigate } from "react-router";

// TODO: Define this type based on the real API response (GET /invoices)
interface InvoiceListItem {
  id: string;
  client: string;
  date: string;
  amount: string;
  status: string;
}

export const InvoiceTable = () => {
  const navigate = useNavigate();

  // TODO: Replace with real API fetch (GET /invoices)
  const invoices: InvoiceListItem[] = [];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "text-[#078900]";
      case "overdue":
        return "text-[#F04C4C]";
      case "pending":
        return "text-[#DA6D1F]";
      case "draft":
        return "text-[#363146]";
      default:
        return "text-[#363146]";
    }
  };

  const columns: Column<InvoiceListItem>[] = [
    { header: "Invoice ID", accessor: "id" },
    { header: "Client Name", accessor: "client" },
    { header: "Date", accessor: "date" },
    { header: "Amount", accessor: "amount" },
    {
      header: "Status",
      render: (item) => (
        <span className={`font-medium ${getStatusColor(item.status)}`}>
          {item.status}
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

  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center mt-8">
        <p className="text-[#514A68] font-medium text-base mb-1">
          No invoices yet
        </p>
        <p className="text-[#8B83A4] text-sm">
          Create your first invoice to get started
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <Table
        data={invoices}
        columns={columns}
        keyExtractor={(item) => item.id}
        onClick={(item) => {
          void navigate(`/invoices/${item.id}`);
        }}
      />
    </div>
  );
};
