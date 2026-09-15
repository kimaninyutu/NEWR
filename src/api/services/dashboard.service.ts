import { apiService } from "@/utils/lib/api";
import type {
  DashboardMetadata,
  DashboardOverview,
} from "@/utils/lib/types/dashboard.types";

interface DashboardResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
  errors?: Record<string, string>;
}

export interface DashboardOverviewQuery {
  cash_flow_period: string;
}

export const dashboardService = {
  getOverview: (query: DashboardOverviewQuery, businessId: string) =>
    apiService.get<DashboardResponse<DashboardOverview>>(
      `/${businessId}/dashboard`,
      { params: { cash_flow_period: query.cash_flow_period } },
    ),

  getMetadata: (_: undefined, businessId: string) =>
    apiService.get<DashboardResponse<DashboardMetadata>>(
      `/${businessId}/dashboard/metadata`,
    ),
};

