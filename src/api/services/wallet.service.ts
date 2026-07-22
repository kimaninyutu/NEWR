import { apiService } from "@/utils/lib/api";
import type { WalletData } from "@/utils/lib/types/wallet.types";

export interface CreateWalletRequest {
  currency: string;
}

export interface CreateWalletResponse {
  status: "success" | "error";
  message: string;
  data: WalletData;
}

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

export interface InteracEmailLinkData {
  confirm_token: string;
  two_fa_method?: "email" | "authenticator";
}

export interface RequestInteracEmailLinkResponse {
  status: "success" | "error";
  message: string;
  data: InteracEmailLinkData;
}

export interface ConfirmInteracEmailLinkResponse {
  status: "success" | "error";
  message: string;
  data: { status: string };
}

export const walletService = {
  createWallet: (data: CreateWalletRequest, businessId: string) =>
    apiService.post<CreateWalletResponse>(`/${businessId}/wallets`, data),

  listWallets: (_: undefined, businessId: string) =>
    apiService.get<ListWalletsResponse>(`/${businessId}/wallets`),

  walletById: (walletId: string, businessId: string) =>
    apiService.get<GetWalletResponse>(
      `/${businessId}/wallets/${walletId}`,
    ),

  // Link an Interac email to a CAD wallet: request → OTP confirm, mirroring
  // the payouts/swaps confirm-token pattern used elsewhere in this app.
  requestInteracEmailLink: (
    data: { wallet_id: string; email: string },
    businessId: string,
  ) =>
    apiService.post<RequestInteracEmailLinkResponse>(
      `/${businessId}/wallets/${data.wallet_id}/interac-email`,
      { email: data.email },
    ),

  confirmInteracEmailLink: (
    data: { wallet_id: string; confirm_token: string; code: string },
    businessId: string,
  ) =>
    apiService.post<ConfirmInteracEmailLinkResponse>(
      `/${businessId}/wallets/${data.wallet_id}/interac-email/confirm`,
      { confirm_token: data.confirm_token, code: data.code },
    ),

  resendInteracEmailLinkOtp: (
    data: { wallet_id: string; confirm_token: string },
    businessId: string,
  ) =>
    apiService.post<{ status: string; message: string; data: undefined }>(
      `/${businessId}/wallets/${data.wallet_id}/interac-email/resend-otp`,
      { confirm_token: data.confirm_token },
    ),
};
