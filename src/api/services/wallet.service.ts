import { apiService } from "@/utils/lib/api";
import type {
  WalletData,
  WalletPendingData,
  WalletStats,
  WalletVerificationData,
} from "@/utils/lib/types/wallet.types";

export interface CreateWalletRequest {
  currency: string;
}

export interface CreateWalletResponse {
  status: "success" | "error";
  message: string;
  data: WalletData | WalletPendingData;
}

export const isWalletPending = (
  data: WalletData | WalletPendingData,
): data is WalletPendingData => "wallet" in data;

export interface ListWalletsResponse {
  status: "success" | "error";
  message: string;
  data: WalletData[];
}

export interface GetWalletResponse {
  status: "success" | "error";
  message: string;
  data: WalletData;
}

export interface WalletStatsQuery {
  walletId: string;
  period?: string;
}

export interface GetWalletStatsResponse {
  status: "success" | "error";
  message: string;
  data: WalletStats;
}
// GET /wallet-verification and POST /wallet-verification/continue share this
// shape — the doc says continue "uses the same verification shape" as the read.
export interface WalletVerificationResponse {
  status: "success" | "error";
  message: string;
  data: WalletVerificationData;
}

// See BUSINESS_INTERAC_EMAIL_FRONTEND_HANDOFF.md for the full contract.
export interface StartInteracEmailVerificationData {
  challenge_token: string;
  email: string;
}

export interface StartInteracEmailVerificationResponse {
  status: "success" | "error";
  message: string;
  data: StartInteracEmailVerificationData;
}

export interface ConfirmInteracEmailVerificationData {
  email: string;
  status: "processing";
  rejection_reason: string | null;
}

export interface ConfirmInteracEmailVerificationResponse {
  status: "success" | "error";
  message: string;
  data: ConfirmInteracEmailVerificationData;
}

export const walletService = {
  createWallet: (data: CreateWalletRequest, businessId: string) =>
    apiService.post<CreateWalletResponse>(`/${businessId}/wallets`, data),

  listWallets: (_: undefined, businessId: string) =>
    apiService.get<ListWalletsResponse>(`/${businessId}/wallets`),

  walletById: (walletId: string, businessId: string) =>
    apiService.get<GetWalletResponse>(`/${businessId}/wallets/${walletId}`),

  walletStats: (query: WalletStatsQuery, businessId: string) =>
    apiService.get<GetWalletStatsResponse>(
      `/${businessId}/wallets/${query.walletId}/stats`,
      query.period ? { params: { period: query.period } } : undefined,
    ),

  getWalletVerification: (_: undefined, businessId: string) =>
    apiService.get<WalletVerificationResponse>(
      `/${businessId}/wallet-verification`,
    ),

  // Same request for a timer-driven poll: not held while offline, since the
  // next tick fetches fresh data anyway.
  pollWalletVerification: (_: undefined, businessId: string) =>
    apiService.get<WalletVerificationResponse>(
      `/${businessId}/wallet-verification`,
      { holdWhenOffline: false },
    ),

  continueWalletVerification: (
    data: { currency: string },
    businessId: string,
  ) =>
    apiService.post<WalletVerificationResponse>(
      `/${businessId}/wallet-verification/continue`,
      data,
    ),

  acceptWalletTerms: (
    data: { signed_agreement_id: string; currency: string },
    businessId: string,
  ) =>
    apiService.post<WalletVerificationResponse>(
      `/${businessId}/wallet-verification/terms`,
      data,
    ),

  // Link an Interac email to the business's CAD wallet: start → OTP confirm.
  // Per the handoff doc there's no per-wallet id in the path — a business has
  // one CAD wallet — and no resend endpoint (see interac-otp-step.tsx).
  startInteracEmailVerification: (
    data: { email: string },
    businessId: string,
  ) =>
    apiService.post<StartInteracEmailVerificationResponse>(
      `/${businessId}/wallets/interac-email`,
      { email: data.email },
    ),

  confirmInteracEmailVerification: (
    data: { challenge_token: string; code: string },
    businessId: string,
  ) =>
    apiService.post<ConfirmInteracEmailVerificationResponse>(
      `/${businessId}/wallets/interac-email/confirm`,
      { challenge_token: data.challenge_token, code: data.code },
    ),

  // Resend not supported by the backend yet — see
  // BUSINESS_INTERAC_EMAIL_FRONTEND_HANDOFF.md ("no resend endpoint";
  // recovery is restarting the email-submission step for a fresh challenge_token).
  // resendInteracEmailVerification: (
  //   data: { challenge_token: string },
  //   businessId: string,
  // ) =>
  //   apiService.post<{ status: string; message: string; data: undefined }>(
  //     `/${businessId}/wallets/interac-email/resend-otp`,
  //     { challenge_token: data.challenge_token },
  //   ),
};
