import { apiService } from "@/utils/lib/api";
import type {
  Transaction,
  TransactionListData,
  TransactionListQuery,
  TransactionMetadata,
  TransactionResponse,
  TransactionStatsData,
  TransactionStatsQuery,
} from "@/utils/lib/types/transaction.types";

export const transactionService = {
  getTransactions: (query: TransactionListQuery, businessId: string) =>
    apiService.get<TransactionResponse<TransactionListData>>(
      `/${businessId}/transactions`,
      { params: { ...query } },
    ),

  getTransactionById: (transactionId: string, businessId: string) =>
    apiService.get<TransactionResponse<Transaction>>(
      `/${businessId}/transactions/${transactionId}`,
    ),

  getTransactionStats: (query: TransactionStatsQuery, businessId: string) =>
    apiService.get<TransactionResponse<TransactionStatsData>>(
      `/${businessId}/transactions/stats`,
      query.currency ? { params: { currency: query.currency } } : undefined,
    ),

  getTransactionMetadata: (_: undefined, businessId: string) =>
    apiService.get<TransactionResponse<TransactionMetadata>>(
      `/${businessId}/transactions/metadata`,
    ),

  getWalletTransactions: (walletId: string, businessId: string) =>
    apiService.get<TransactionResponse<Transaction[]>>(
      `/${businessId}/wallets/${walletId}/transactions`,
    ),
};
