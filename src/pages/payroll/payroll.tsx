import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useState } from "react";
import { useLocation } from "react-router";
import { ReadError } from "@/components/shared/read-error";
import type { PayrollSettings } from "@/utils/lib/types/payroll.types";
import PayRuns from "./component/payruns/payruns";
import { PayrollOverview } from "./component/overview/payroll-overview";
import { Payments } from "./component/payments/payments";
import { PayrollReports } from "./component/reports/payroll-reports";
import { PayrollSetup } from "./component/setup/payroll-setup";
import { PayrollTabs, type PayrollTab } from "./component/payroll-tabs";
import { PayrollLoading } from "./common/payroll-loading";
import { usePayrollRead } from "./common/use-payroll-read";

const PayRoll = () => {
  useDocumentTitle("Rolla Business - Payroll");
  const location = useLocation();
  const requestedTab = (location.state as { tab?: PayrollTab } | null)?.tab;
  const [tab, setTab] = useState<PayrollTab>(requestedTab ?? "overview");
  const setup = usePayrollRead<{ settings: PayrollSettings }>("settings");

  if (setup.error) return <ReadError error={setup.error} onRetry={setup.reload} />;
  if (!setup.data || !setup.businessId) return <PayrollLoading label="Loading payroll" />;

  const { settings } = setup.data;
  if (!settings.setup_completed)
    return (
      <PayrollSetup
        businessId={setup.businessId}
        settings={settings}
        onCompleted={setup.reload}
      />
    );

  // `relative` keeps screen-reader-only labels (absolutely positioned) inside
  // the scrolling page; without it they anchor to <body> and stretch it.
  return (
    <div className="relative w-full">
      <PayrollTabs activeTab={tab} onChange={setTab} />
      {tab === "overview" && <PayrollOverview onOpenPayRuns={() => setTab("payrun")} />}
      {tab === "payrun" && <PayRuns />}
      {tab === "payments" && <Payments />}
      {tab === "reports" && <PayrollReports />}
    </div>
  );
};

export default PayRoll;
