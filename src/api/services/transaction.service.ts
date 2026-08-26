import { apiService } from "@/utils/lib/api";
import type {
  TransactionListResponse,
  TransactionMetadataResponse,
  GenerateReceiptResponse,
} from "@/utils/lib/types/transaction.types";

export interface TransactionListParams {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  currency?: string;
  start_date?: string;
  end_date?: string;
}

export const transactionService = {
  listTransactions: (businessId: string, params?: TransactionListParams) =>
    apiService.get<TransactionListResponse>(`/${businessId}/transactions`, {
      params: params as Record<string, unknown>,
    }),

  getMetadata: (businessId: string) =>
    apiService.get<TransactionMetadataResponse>(
      `/${businessId}/transactions/metadata`,
    ),

  
  generateReceipt: (businessId: string, transactionId: string) =>
    apiService.post<GenerateReceiptResponse>(
      `/${businessId}/receipts/${transactionId}/generate`,
      {},
    ),
};
