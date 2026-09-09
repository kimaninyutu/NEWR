import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useState } from "react";
import { useLocation } from "react-router";
import PayRuns from "./component/payruns/payruns";
import { PayrollOverview } from "./component/overview/payroll-overview";
import { Payments } from "./component/payments/payments";
import { PayrollTabs, type PayrollTab } from "./component/payroll-tabs";


const PayRoll = () => {
  useDocumentTitle("Rolla Business - Payroll");
  const location = useLocation();
  const requestedTab = (location.state as { tab?: PayrollTab } | null)?.tab;
  const [tab, setTab] = useState<PayrollTab>(requestedTab ?? "overview");


  return (
    <div className="w-full">
      <PayrollTabs activeTab={tab} onChange={setTab} />
      {tab === "overview" && <PayrollOverview onOpenPayRuns={() => setTab("payrun")} />}
      {tab === "payrun" && <PayRuns />}
      {tab === "payments" && <Payments />}
      {tab === "reports" && <div>Reports</div>}
    </div>

  )
};

export default PayRoll;
