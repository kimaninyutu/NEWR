import FormatCurrency from "@/components/shared/format-currency";
import type { PayrunReviewSummary } from "../../data";

interface ReviewSummaryCardProps {
  summary: PayrunReviewSummary;
}

export const ReviewSummaryCard = ({ summary }: ReviewSummaryCardProps) => (
  <article className="h-[210px] flex flex-col justify-between border border-[#EEEEF4] bg-white p-4 rounded">
    <h2 className="body-lg-semibold text-[#1D1A27]">Summary</h2>
    <div className=" space-y-4  text-[#514A68]">
      <div className="flex items-center justify-between">
        <span className="body-md text-(--color-text-body)">
          {summary.groupName}
        </span>
        <span className="text-[#363146] body-sm">
          {summary.employeeCount} Employees
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="body-md text-(--color-text-body)">Payment Date</span>
        <span className="text-[#363146] body-sm">{summary.paymentDate}</span>
      </div>
    </div>
    <div className="mt-3 flex items-center justify-between border-t border-[#EEEEF4] pt-3 body-lg-semibold text-[#1D1A27]">
      <span>Total</span>
      <FormatCurrency amount={Number(summary.total)} code={summary.currency} />
    </div>
  </article>
);
