import Button from "@/components/shared/form/button";
import { formatMoney } from "../../../common/format-money";
import { toPayBreakdown, type PayLine, type PayrunRow } from "./process-view";

interface EmployeePayBreakdownProps {
  row: PayrunRow;
  walletCurrency: string;
  payDate: string;
  /** Absent when the item's employee is unknown: adjustments need the hire. */
  onAddAdjustment?: () => void;
  onSkip: () => void;
  onInclude: () => void;
}

const PayLineList = ({
  title,
  lines,
  currency,
}: {
  title: string;
  lines: PayLine[];
  currency: string;
}) => (
  <div className="space-y-3">
    <p className="body-xs-semibold text-[#1D1A27]">{title}</p>
    {lines.map((line) => (
      <div key={line.id} className="flex justify-between gap-4 body-xs text-[#363146]">
        <span>{line.label}</span>
        <span>{formatMoney(line.amount, currency, 2)}</span>
      </div>
    ))}
  </div>
);

/** Expanded row content: earnings, deductions and employer contributions for one employee. */
export const EmployeePayBreakdown = ({
  row,
  walletCurrency,
  payDate,
  onAddAdjustment,
  onSkip,
  onInclude,
}: EmployeePayBreakdownProps) => {
  const { item, cost, rate } = row;
  const breakdown = toPayBreakdown(item);
  const earnings = [
    ...breakdown.earnings,
    { id: "gross-pay", label: "Gross Pay", amount: Number(item.totals.gross) },
  ];
  const skipped = item.status === "skipped";

  return (
    <div className="space-y-6 px-6 pb-6 pt-4">
      <div className="grid gap-8 md:grid-cols-3 md:gap-16">
        <PayLineList title="Earnings" lines={earnings} currency={item.currency} />
        <PayLineList
          title="Employee deductions"
          lines={breakdown.employeeDeductions}
          currency={item.currency}
        />
        <PayLineList
          title="Employer contribution"
          lines={breakdown.employerContributions}
          currency={item.currency}
        />
      </div>
      <p className="body-xs text-[#363146]">
        {skipped || cost === undefined ? (
          "Not paid on this run"
        ) : (
          <>
            Paid in {item.currency} on {payDate} &middot; Net pay in {walletCurrency} &asymp;{" "}
            {formatMoney(cost, walletCurrency, 2)}
            {rate && ` at ${rate}`}
          </>
        )}
      </p>
      <div className="flex gap-5">
        {onAddAdjustment && (
          <Button size="SMALL" className="normal-case" onClick={onAddAdjustment}>
            Add adjustment
          </Button>
        )}
        {skipped ? (
          <Button size="SMALL" color="WHITE" className="normal-case" onClick={onInclude}>
            Include
          </Button>
        ) : (
          <Button size="SMALL" color="WHITE" className="normal-case" onClick={onSkip}>
            Skip from run
          </Button>
        )}
      </div>
    </div>
  );
};
