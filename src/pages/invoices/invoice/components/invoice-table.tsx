import { FAKE_DATA } from "@/utils/constants/mock-data";
import { Table } from "@/components/shared/table";
import type { Column } from "@/components/shared/table";
import { useNavigate } from "react-router";

export const InvoiceTable = () => {
  const navigate = useNavigate();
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

  const columns: Column<(typeof FAKE_DATA)[0]>[] = [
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
        data={FAKE_DATA}
        columns={columns}
        keyExtractor={(item) => item.id}
        onClick={(item) => {
          void navigate(`/invoices/${item.id}`);
        }}
      />
    </div>
  );
};
