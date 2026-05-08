import { FAKE_DATA } from "../../../../utils/mock-data";

export const InvoiceTable = () => {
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

  return (
    <div className="mt-8">
      <div className="overflow-x-auto">
        <table className="min-w-full text-center border-separate border-spacing-y-2">
          <thead>
            <tr className="text-[#363146] font-medium text-base bg-[#F8FAFC]">
              <th className="px-6 py-4 font-medium rounded-l-lg">Invoice ID</th>
              <th className="px-6 py-4 font-medium">Client Name</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Amount</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium rounded-r-lg"></th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {FAKE_DATA.map((invoice, index) => (
              <tr
                key={invoice.id}
                className={`${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                } transition-colors text-[#363146] text-base`}
              >
                <td className="px-6 py-4 rounded-l-lg">{invoice.id}</td>
                <td className="px-6 py-4">{invoice.client}</td>
                <td className="px-6 py-4">{invoice.date}</td>
                <td className="px-6 py-4">{invoice.amount}</td>
                <td
                  className={`px-6 py-4 font-medium ${getStatusColor(
                    invoice.status,
                  )}`}
                >
                  {invoice.status}
                </td>
                <td className="px-6 py-4 rounded-r-lg">
                  <button className="text-gray-600 hover:text-[#3C329D] font-medium transition-colors">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
