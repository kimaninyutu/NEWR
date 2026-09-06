import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useState } from "react";
import PayRuns from "./component/payruns/payruns";
import { PayrollOverview } from "./component/overview/payroll-overview";
import { PayrollTabs, type PayrollTab } from "./component/payroll-tabs";


const PayRoll = () => {
  useDocumentTitle("Rolla Business - Payroll");
  const [tab, setTab] = useState<PayrollTab>("overview");


  return (
    <div className="w-full">
      <PayrollTabs activeTab={tab} onChange={setTab} />
      {tab === "overview" && <PayrollOverview onOpenPayRuns={() => setTab("payrun")} />}
      {tab === "payrun" && <PayRuns />}
      {tab === "payments" && <div>Payments</div>}
      {tab === "reports" && <div>Reports</div>}
    </div>

  )
};

export default PayRoll;
