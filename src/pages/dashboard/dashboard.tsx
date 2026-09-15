import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import useRequest from "@/api/hooks/useRequest";
import {
  dashboardService,
  type DashboardOverviewQuery,
} from "@/api/services/dashboard.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type {
  DashboardMetadata,
  DashboardOverview,
} from "@/utils/lib/types/dashboard.types";
import { useToast } from "@/utils/hooks/useToast";
import DashboardStats from "./components/dashboard-stats";
import DashboardCashFlow from "./components/dashboard-cash-flow";
import DashboardCurrencyAllocation from "./components/dashboard-currency-allocation";
import DashboardMonthlyStats from "./components/dashboard-monthly-stats";
import DashboardQuickAction from "./components/dashboard-quick-action";
import DashboardTransaction from "./components/dashboard-transaction";

const DashboardPage = () => {
  useDocumentTitle("Rolla Business - Dashboard");
  const businessId = useSelector(selectBusinessId) ?? "";
  const { showError } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState("");

  const {
    queryFn: fetchMetadata,
    data: metadata,
    loading: metadataLoading,
  } = useRequest<undefined, string, DashboardMetadata>(
    dashboardService.getMetadata,
    businessId,
  );

  const {
    queryFn: fetchOverview,
    data: overview,
    loading: overviewLoading,
    error: overviewError,
  } = useRequest<DashboardOverviewQuery, string, DashboardOverview>(
    dashboardService.getOverview,
    businessId,
  );

  useEffect(() => {
    if (!businessId) return;

    fetchMetadata(undefined, {
      onSuccess: (dashboardMetadata) => {
        const defaultPeriod = dashboardMetadata.cash_flow_periods.find(
          (period) =>
            period.value === dashboardMetadata.default_cash_flow_period,
        );

        if (!defaultPeriod) {
          showError("Dashboard metadata does not include a valid default period.");
          return;
        }

        setSelectedPeriod(defaultPeriod.value);
      },
      onError: (message) => showError(message),
    });
  }, [businessId, fetchMetadata, showError]);

  useEffect(() => {
    if (!businessId || !selectedPeriod) return;

    fetchOverview(
      { cash_flow_period: selectedPeriod },
      { onError: (message) => showError(message) },
    );
  }, [businessId, fetchOverview, selectedPeriod, showError]);

  const dashboardLoading =
    metadataLoading ||
    overviewLoading ||
    (!overview && Boolean(selectedPeriod) && !overviewError);

  return (
    <div className="space-y-6">
      <DashboardStats
        summary={overview?.summary}
        loading={dashboardLoading}
      />

      {/* Mobile view */}
      <div className="flex flex-col gap-6 md:hidden">
        <DashboardQuickAction />
        <DashboardCashFlow
          cashFlow={overview?.cash_flow}
          periods={metadata?.cash_flow_periods ?? []}
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
          loading={dashboardLoading}
        />
        <DashboardCurrencyAllocation
          allocation={overview?.currency_allocation ?? []}
          loading={dashboardLoading}
        />
        <DashboardMonthlyStats
          stats={overview?.monthly_stats}
          loading={dashboardLoading}
        />
        <DashboardTransaction
          transactions={overview?.recent_transactions ?? []}
          loading={dashboardLoading}
        />
      </div>

      {/* Desktop view */}
      <div className="hidden md:grid md:grid-cols-[1fr_393px] gap-6">
        <div className="flex flex-col gap-6">
          <DashboardCashFlow
            cashFlow={overview?.cash_flow}
            periods={metadata?.cash_flow_periods ?? []}
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
            loading={dashboardLoading}
          />
          <DashboardTransaction
            transactions={overview?.recent_transactions ?? []}
            loading={dashboardLoading}
          />
        </div>

        <div className="flex flex-col gap-6">
          <DashboardCurrencyAllocation
            allocation={overview?.currency_allocation ?? []}
            loading={dashboardLoading}
          />
          <DashboardQuickAction />
          <DashboardMonthlyStats
            stats={overview?.monthly_stats}
            loading={dashboardLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
