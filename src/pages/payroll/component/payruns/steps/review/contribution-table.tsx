import FormatCurrency from "@/components/shared/format-currency";
import type { ContributionRow } from "../../data";

interface ContributionTableProps {
  rows: ContributionRow[];
}

export const ContributionTable = ({ rows }: ContributionTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[480px] border-collapse text-left body-sm">
      <thead className="bg-[#F8FAFC] text-base font-medium text-[#363146]">
        <tr>
          <th className="px-5 py-3 font-medium">Description</th>
          <th className="px-3 py-3 font-medium">Your Employee</th>
          <th className="px-3 py-3 font-medium">Your Company</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr
            key={row.id}
            className={` text-[#363146] ${index % 2 === 0 ? "" : "bg-[#F8FAFC]"}`}>
            <td className="px-5 py-3.5">{row.description}</td>
            <td className="px-3 py-3.5">
              <FormatCurrency
                amount={Number(row.employee)}
                code={row.currency}
              />
            </td>
            <td className="px-3 py-3.5">
              <FormatCurrency
                amount={Number(row.company)}
                code={row.currency}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
