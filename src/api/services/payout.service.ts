import { apiService } from "@/utils/lib/api";
import type {
  Beneficiary,
  Bank,
  PayoutBreakdown,
  PayoutData,
  ConfirmResult,
} from "@/utils/lib/types/payout.types";

interface ApiResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
}

export interface BreakdownQuery {
  currency: string;
  payout_type: "internal" | "external";
  amount?: string;
  amount_to?: string;
  to_currency?: string;
  payment_rail?: string;
  [key: string]: unknown;
}

export const payoutService = {
  listBeneficiaries: (
    query: { currency: string; transfer_method: string },
    businessId: string,
  ) =>
    apiService.get<ApiResponse<Beneficiary[]>>(
      `/${businessId}/payouts/beneficiaries`,
      { params: query },
    ),

  lookupUser: (query: { recipient: string; currency: string }, businessId: string) =>
    apiService.get<ApiResponse<{ name: string }>>(
      `/${businessId}/payouts/lookup-user`,
      { params: query },
    ),

  listBanks: (query: { currency: string; country: string }, businessId: string) =>
    apiService.get<ApiResponse<{ banks: Bank[] }>>(`/${businessId}/banks`, {
      params: query,
    }),

  resolveAccount: (
    data: { bank_id: string; account_number: string },
    businessId: string,
  ) =>
    apiService.post<ApiResponse<Record<string, unknown>>>(
      `/${businessId}/banks/resolve-account`,
      data,
    ),

  verifyAccount: (
    query: { bank_id: string; account_number: string },
    businessId: string,
  ) =>
    apiService.get<ApiResponse<Record<string, unknown>>>(
      `/${businessId}/banks/verify`,
      { params: query },
    ),

  breakdown: (query: BreakdownQuery, businessId: string) =>
    apiService.get<ApiResponse<PayoutBreakdown>>(
      `/${businessId}/payouts/breakdown`,
      { params: query },
    ),

  createPayout: (data: Record<string, unknown>, businessId: string) =>
    apiService.post<ApiResponse<PayoutData>>(`/${businessId}/payouts`, data),

  confirmPayout: (
    data: { confirm_token: string; code: string },
    businessId: string,
  ) =>
    apiService.post<ApiResponse<ConfirmResult>>(
      `/${businessId}/payouts/confirm`,
      data,
      // 401 here means the token expired or hit 3 failed attempts, not an
      // invalid session — handle it locally instead of logging the user out.
      { skip401Redirect: true },
    ),

  resendOtp: (data: { confirm_token: string }, businessId: string) =>
    apiService.post<ApiResponse<undefined>>(
      `/${businessId}/payouts/resend-otp`,
      data,
    ),

  cancelPayout: (data: { confirm_token: string }, businessId: string) =>
    apiService.deleteWithBody<ApiResponse<undefined>>(
      `/${businessId}/payouts/cancel`,
      data,
    ),
};
