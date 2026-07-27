import { apiService } from "@/utils/lib/api";
import type {
  SwapBreakdown,
  SwapData,
  ConfirmResult,
} from "@/utils/lib/types/payout.types";

interface ApiResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
}

export interface SwapBreakdownQuery {
  from_currency: string;
  to_currency: string;
  amount?: string;
  amount_to?: string;
  [key: string]: unknown;
}

export const swapService = {
  breakdown: (query: SwapBreakdownQuery, businessId: string) =>
    apiService.get<ApiResponse<SwapBreakdown>>(`/${businessId}/swaps/breakdown`, {
      params: query,
    }),

  createSwap: (
    data: { from_currency: string; to_currency: string; amount: number },
    businessId: string,
  ) => apiService.post<ApiResponse<SwapData>>(`/${businessId}/swaps`, data),

  confirmSwap: (
    data: { confirm_token: string; code: string },
    businessId: string,
  ) =>
    apiService.post<ApiResponse<ConfirmResult>>(
      `/${businessId}/swaps/confirm`,
      data,
    ),

  resendOtp: (data: { confirm_token: string }, businessId: string) =>
    apiService.post<ApiResponse<undefined>>(
      `/${businessId}/swaps/resend-otp`,
      data,
    ),

  cancelSwap: (data: { confirm_token: string }, businessId: string) =>
    apiService.deleteWithBody<ApiResponse<undefined>>(
      `/${businessId}/swaps/cancel`,
      data,
    ),
};
