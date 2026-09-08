import FormatCurrency from "@/components/shared/format-currency";
import type { PayrunBreakdown } from "../../data";

interface PayrunBreakdownCardProps {
  breakdown: PayrunBreakdown;
}

const Row = ({
  label,
  amount,
  code,
  negative = false,
  emphasis = false,
}: {
  label: string;
  amount: string;
  code: string;
  negative?: boolean;
  emphasis?: boolean;
}) => (
  <div
    className={`flex items-center justify-between py-7 border-t border-[#EEEEF4] ${
      emphasis
        ? "body-sm-semibold text-[#1D1A27]"
        : "body-sm text-[#514A68]"
    }`}>
    <span>{label}</span>
    <span className={emphasis ? "text-[#1D1A27]" : "text-[#363146]"}>
      {negative && "-"}
      <FormatCurrency amount={Number(amount)} code={code} />
    </span>
  </div>
);

export const PayrunBreakdownCard = ({ breakdown }: PayrunBreakdownCardProps) => (
  <aside className="h-fit rounded  bg-white p-4">
    <h2 className="body-sm-semibold text-[#1D1A27] mb-5">Payrun Breakdown</h2>
    <div className="mt-2 ">
      <Row
        label="Gross Earnings"
        amount={breakdown.grossEarnings}
        code={breakdown.currency}
      />
      <Row
        label="Benefits"
        amount={breakdown.benefits}
        code={breakdown.currency}
      />
      <Row
        label="Tax"
        amount={breakdown.tax}
        code={breakdown.currency}
        negative
      />
      <Row
        label="Deductions"
        amount={breakdown.deductions}
        code={breakdown.currency}
        negative
      />
      <Row
        label="Net pay"
        amount={breakdown.netPay}
        code={breakdown.currency}
        emphasis
      />
    </div>
  </aside>
);
