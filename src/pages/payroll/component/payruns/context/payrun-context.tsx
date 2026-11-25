import {
  createContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * The open run's state until runs are read from the API:
 * `active`    – next run not processed
 * `processed` – next run has been processed (card shows "Processed" + Cancel)
 * `skipped`   – next run was skipped
 */
export type ScheduleStatus = "active" | "processed" | "skipped";

export interface PayrunContextValue {
  scheduleStatus: ScheduleStatus;
  setScheduleStatus: (status: ScheduleStatus) => void;
  /** Whether payslips were sent for the run that was just processed. */
  payslipSent: boolean;
  setPayslipSent: (sent: boolean) => void;
}

const PayrunContext = createContext<PayrunContextValue | null>(null);

/**
 * Holds the little bit of pay-run state that must survive navigation between
 * the `/payroll` tab screen and the standalone `/payroll/pay-runs/*` routes.
 */
export const PayrunProvider = ({ children }: { children: ReactNode }) => {
  const [scheduleStatus, setScheduleStatus] = useState<ScheduleStatus>("active");
  const [payslipSent, setPayslipSent] = useState(false);

  const value = useMemo(
    () => ({
      scheduleStatus,
      setScheduleStatus,
      payslipSent,
      setPayslipSent,
    }),
    [scheduleStatus, payslipSent],
  );

  return (
    <PayrunContext.Provider value={value}>{children}</PayrunContext.Provider>
  );
};

export default PayrunContext;
