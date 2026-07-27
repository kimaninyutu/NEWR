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

      {/* Mobile view */}
      <div className="flex flex-col gap-6 md:hidden">
        <DashboardQuickAction />
        <DashboardCashFlow />
        <DashboardCurrencyAllocation />
        <DashboardMonthlyStats />
        <DashboardTransaction />
      </div>

      {/* Desktop view */}
      <div className="hidden md:grid md:grid-cols-[1fr_393px] gap-6">
        <div className="flex flex-col gap-6">
          <DashboardCashFlow />
          <DashboardTransaction />
        </div>

        <div className="flex flex-col gap-6">
          <DashboardCurrencyAllocation />
          <DashboardQuickAction />
          <DashboardMonthlyStats />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
