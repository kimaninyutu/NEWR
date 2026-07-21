import useDocumentTitle from "@/utils/hooks/useDocuments";
import DashboardStats from "./components/dashboard-stats";
import DashboardMonthlyStats from "./components/dashboard-monthly-stats";
import DashboardQuickAction from "./components/dashboard-quick-action";
import DashboardTransaction from "./components/dashboard-transaction";

const DashboardPage = () => {
  useDocumentTitle("Rolla Business - Dashboard");
  return (
    <div className="space-y-6">
      <DashboardStats />

      <div className="w-full flex items-end flex-col-reverse md:flex-row gap-6">
        <DashboardTransaction />
        <div className="flex flex-col gap-4 w-full md:w-auto shrink-0">
          <DashboardQuickAction />
          <DashboardMonthlyStats />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
