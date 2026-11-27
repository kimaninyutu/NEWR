import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { payrollRoutes } from "../routes";
import { PayrollTabs } from "./payroll-tabs";

/**
 * A Pay Runs page outside the Payroll page itself (Edit, Process, Calendar):
 * the Payroll tabs stay above it, on Pay Runs, and a tab opens the Payroll
 * page there. `relative` keeps screen-reader-only labels inside the page.
 */
export const PayrollSubPage = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  return (
    <div className="relative w-full">
      <PayrollTabs
        activeTab="payrun"
        onChange={(tab) => navigate(payrollRoutes.home, { state: { tab } })}
      />
      {children}
    </div>
  );
};
