import { apiService } from "@/utils/lib/api";
import { getConfig } from "@/utils/lib/config";
import type { Payment } from "@/utils/lib/types/invoice.types";
import type {
  PublicInvoiceResponse,
  BankTransferIntentResponse,
  CardIntentResponse,
  PresignedReceiptResponse,
} from "@/utils/lib/types/public-payment.types";

const getPublicBaseURL = () => getConfig().apiUrl.replace(/\/business$/, "");

const publicOpts = () => ({
  skipAuth: true as const,
  skipTokenRefresh: true as const,
  baseURL: getPublicBaseURL(),
});

export const publicPaymentService = {
  getPublicInvoice: (token: string) => {
    return apiService.get<PublicInvoiceResponse>(`/invoice-payment/${token}`, publicOpts());
  },

  createBankTransferIntent: (token: string, paymentOptionId: string) => {
    return apiService.post<BankTransferIntentResponse>(
      `/invoice-payment/${token}/payment-options/${paymentOptionId}/bank-transfer-intent`,
      {},
      publicOpts(),
    );
  },

  confirmBankTransfer: (token: string, paymentOptionId: string) => {
    return apiService.post<{ status: string; data: Payment }>(
      `/invoice-payment/${token}/payment-options/${paymentOptionId}/confirm-bank-transfer`,
      {},
      publicOpts(),
    );
  },

  createCardIntent: (
    token: string,
    paymentOptionId: string,
    data: {
      card_holder_name: string;
      card_number: string;
      expiry: string;
      cvc: string;
    },
  ) => {
    return apiService.post<CardIntentResponse>(
      `/invoice-payment/${token}/payment-options/${paymentOptionId}/card-intent`,
      data,
      publicOpts(),
    );
  },

  getReceiptUploadUrl: (token: string, paymentId: string, filename: string) => {
    return apiService.post<PresignedReceiptResponse>(
      `/invoice-payment/${token}/payments/${paymentId}/receipt/presigned-url`,
      { filename },
      publicOpts(),
    );
  },

  registerReceipt: (
    token: string,
    paymentId: string,
    data: {
      file_key: string;
      filename: string;
      content_type: string;
    },
  ) => {
    return apiService.post<{ status: string }>(
      `/invoice-payment/${token}/payments/${paymentId}/receipt`,
      data,
      publicOpts(),
    );
  },
};
