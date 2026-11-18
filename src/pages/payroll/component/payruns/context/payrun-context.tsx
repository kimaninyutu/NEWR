import {
  createContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { payrunWallets } from "../data";

/**
 * `none`      – no schedule yet (empty state)
 * `active`    – schedule created, next run not processed
 * `processed` – next run has been processed (card shows "Processed" + Cancel)
 * `skipped`   – next run was skipped
 */
export type ScheduleStatus = "none" | "active" | "processed" | "skipped";

export interface PayrunContextValue {
  /** False until the payroll setup wizard has been completed. */
  setupComplete: boolean;
  setSetupComplete: (complete: boolean) => void;
  scheduleStatus: ScheduleStatus;
  setScheduleStatus: (status: ScheduleStatus) => void;
  selectedWalletId: string;
  setSelectedWalletId: (id: string) => void;
  /** Whether payslips were sent for the run that was just processed. */
  payslipSent: boolean;
  setPayslipSent: (sent: boolean) => void;
}

const PayrunContext = createContext<PayrunContextValue | null>(null);

const defaultWalletId =
  payrunWallets.find((wallet) => wallet.id === "usd")?.id ?? payrunWallets[0].id;

/**
 * Holds the little bit of pay-run state that must survive navigation between
 * the `/payroll` tab screen and the standalone `/payroll/pay-runs/*` routes.
 */
export const PayrunProvider = ({ children }: { children: ReactNode }) => {
  const [setupComplete, setSetupComplete] = useState(false);
  const [scheduleStatus, setScheduleStatus] = useState<ScheduleStatus>("none");
  const [selectedWalletId, setSelectedWalletId] = useState(defaultWalletId);
  const [payslipSent, setPayslipSent] = useState(false);

  const value = useMemo(
    () => ({
      setupComplete,
      setSetupComplete,
      scheduleStatus,
      setScheduleStatus,
      selectedWalletId,
      setSelectedWalletId,
      payslipSent,
      setPayslipSent,
    }),
    [setupComplete, scheduleStatus, selectedWalletId, payslipSent],
  );

  return (
    <PayrunContext.Provider value={value}>{children}</PayrunContext.Provider>
  );
};

export default PayrunContext;
