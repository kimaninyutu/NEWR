import { Table } from "@/components/shared/table";
import type { Column } from "@/components/shared/table";
import { useNavigate } from "react-router";
import {
  useInvoiceContext,
  type InvoiceListItem,
} from "@/utils/context/InvoiceContext";

export const InvoiceTable = () => {
  const navigate = useNavigate();
  const { invoices } = useInvoiceContext();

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
