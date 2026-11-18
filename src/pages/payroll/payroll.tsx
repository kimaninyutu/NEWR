import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useState } from "react";
import { useLocation } from "react-router";
import PayRuns from "./component/payruns/payruns";
import { usePayrun } from "./component/payruns/context/use-payrun";
import { PayrollOverview } from "./component/overview/payroll-overview";
import { Payments } from "./component/payments/payments";
import { PayrollReports } from "./component/reports/payroll-reports";
import { PayrollSetup } from "./component/setup/payroll-setup";
import { PayrollTabs, type PayrollTab } from "./component/payroll-tabs";

const PayRoll = () => {
  useDocumentTitle("Rolla Business - Payroll");
  const location = useLocation();
  const { setupComplete } = usePayrun();
  const requestedTab = (location.state as { tab?: PayrollTab } | null)?.tab;
  const [tab, setTab] = useState<PayrollTab>(requestedTab ?? "overview");

  if (!setupComplete) return <PayrollSetup />;

  return (
    <div className="w-full">
      <PayrollTabs activeTab={tab} onChange={setTab} />
      {tab === "overview" && <PayrollOverview onOpenPayRuns={() => setTab("payrun")} />}
      {tab === "payrun" && <PayRuns />}
      {tab === "payments" && <Payments />}
      {tab === "reports" && <PayrollReports />}
    </div>
  );
};

export default PayRoll;
