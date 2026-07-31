import { Table, type Column } from "@/components/shared/table";
import type { Payslip, TeamMember } from "@/data/team-fake-data";

const STATUS_COLOR: Record<string, string> = {
  Paid: "text-[#078900]",
  Pending: "text-[#DA6D1F]",
};

export const PayslipsTab = ({ member }: { member: TeamMember }) => {
  const columns: Column<Payslip>[] = [
    { header: "Payslip ID", accessor: "id" },
    { header: "Payroll Period", accessor: "payrollPeriod" },
    { header: "Pay Date", accessor: "payDate" },
    { header: "Gross", accessor: "gross" },
    { header: "Deductions", accessor: "deductions" },
    { header: "Net Pay", accessor: "netPay" },
    {
      header: "Status",
      render: (p) => (
        <span className={`font-medium ${STATUS_COLOR[p.status] ?? "text-[#363146]"}`}>
          {p.status}
        </span>
      ),
    },
    {
      header: "",
      render: () => (
        <button
          onClick={() => console.log("View payslip")}
          className="text-gray-600 hover:text-[#3C329D] font-medium transition-colors"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="bg-white border border-[#EBEBEF] rounded p-6">
      <Table data={member.payslips} columns={columns} keyExtractor={(p) => p.id} />
    </div>
  );
};
