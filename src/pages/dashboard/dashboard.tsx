import useDocumentTitle from "@/utils/hooks/useDocuments";
import DashboardStats from "./components/dashboard-stats";

const DashboardPage = () => {
  useDocumentTitle("Rolla Business - Dashboard");
  return (
    <div>
      <DashboardStats />
    </div>
  );
};

export default DashboardPage;
