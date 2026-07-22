import useDocumentTitle from "@/utils/hooks/useDocuments";
import DashboardStats from "./components/dashboard-stats";
import DashboardCashFlow from "./components/dashboard-cash-flow";
import DashboardCurrencyAllocation from "./components/dashboard-currency-allocation";
import DashboardMonthlyStats from "./components/dashboard-monthly-stats";
import DashboardQuickAction from "./components/dashboard-quick-action";
import DashboardTransaction from "./components/dashboard-transaction";

const DashboardPage = () => {
  useDocumentTitle("Rolla Business - Dashboard");
  return (
    <div className="space-y-6">
      <DashboardStats />

      {/* Mobile: Stats → Quick Actions → Charts → Monthly Stats → Transactions */}
      <div className="flex flex-col gap-6 md:hidden">
        <DashboardQuickAction />
        <DashboardCashFlow />
        <DashboardCurrencyAllocation />
        <DashboardMonthlyStats />
        <DashboardTransaction />
      </div>

      {/* Desktop: charts row, then transaction + quick actions/monthly stats sidebar */}
      <div className="hidden md:flex md:flex-col gap-6">
        <div className="flex flex-row gap-6">
          <DashboardCashFlow />
          <DashboardCurrencyAllocation />
        </div>

        <div className="flex flex-row gap-4">
          <DashboardTransaction />
          <div className="flex flex-col gap-4 shrink-0">
            <DashboardQuickAction />
            <DashboardMonthlyStats />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
