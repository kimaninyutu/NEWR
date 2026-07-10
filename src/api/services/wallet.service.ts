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

export const walletService = {
  createWallet: (data: CreateWalletRequest, businessId: string) =>
    apiService.post<CreateWalletResponse>(`/${businessId}/wallets`, data),

  listWallets: (_: undefined, businessId: string) =>
    apiService.get<ListWalletsResponse>(`/${businessId}/wallets`),

  walletById: (walletId: string, businessId: string) =>
    apiService.get<GetWalletResponse>(
      `/${businessId}/wallets/${walletId}`,
    ),
};
