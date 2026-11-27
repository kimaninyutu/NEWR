import Button from "@/components/shared/form/button";
import { formatMoney } from "../../../common/format-money";
import type { PayLine, PayrunEmployee } from "./data";

interface EmployeePayBreakdownProps {
  employee: PayrunEmployee;
  payDate: string;
  onAddAdjustment: () => void;
  onSkip: () => void;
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
  employee,
  payDate,
  onAddAdjustment,
  onSkip,
}: EmployeePayBreakdownProps) => {
  const grossPay = employee.earnings.reduce((sum, line) => sum + line.amount, 0);
  const earnings = [...employee.earnings, { id: "gross-pay", label: "Gross Pay", amount: grossPay }];

  return (
    <div className="space-y-6 px-6 pb-6 pt-4">
      <div className="grid gap-8 md:grid-cols-3 md:gap-16">
        <PayLineList title="Earnings" lines={earnings} currency={employee.currency} />
        <PayLineList
          title="Employee deductions"
          lines={employee.employeeDeductions}
          currency={employee.currency}
        />
        <PayLineList
          title="Employer contribution"
          lines={employee.employerContributions}
          currency={employee.currency}
        />
      </div>
      <p className="body-xs text-[#363146]">
        Paid in {employee.currency} on {payDate} &middot; Employer cost &asymp;{" "}
        {employee.employerCostNote}
      </p>
      <div className="flex gap-5">
        <Button size="SMALL" className="normal-case" onClick={onAddAdjustment}>
          Add adjustment
        </Button>
        <Button size="SMALL" color="WHITE" className="normal-case" onClick={onSkip}>
          Skip from run
        </Button>
      </div>
    </div>
  );
};
