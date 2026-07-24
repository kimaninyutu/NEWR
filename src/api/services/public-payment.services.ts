import { apiService } from "@/utils/lib/api";
import { getConfig } from "@/utils/lib/config";
import type {
  PublicInvoiceResponse,
  PaymentIntentResponse,
  PaymentConfirmationResponse,
  CardIntentResponse,
  PresignedReceiptResponse,
} from "@/utils/lib/types/public-payment.types";

const getPublicBaseURL = () => getConfig().apiUrl.replace(/\/business$/, "");

const publicOpts = () => ({
  skipAuth: true as const,
  skipTokenRefresh: true as const,
  baseURL: getPublicBaseURL(),
});

interface CardDetails {
  card_holder_name: string;
  card_number: string;
  expiry: string;
  cvc: string;
}

function createPaymentIntent(
  token: string,
  paymentOptionId: string,
): ReturnType<typeof apiService.post<PaymentIntentResponse>>;

function createPaymentIntent(
  token: string,
  paymentOptionId: string,
  card: CardDetails,
): ReturnType<typeof apiService.post<CardIntentResponse>>;

function createPaymentIntent(
  token: string,
  paymentOptionId: string,
  card?: CardDetails,
) {
  return apiService.post<PaymentIntentResponse | CardIntentResponse>(
    `/invoice-payment/${token}/payment-intent`,
    card
      ? { payment_option_id: paymentOptionId, card }
      : { payment_option_id: paymentOptionId },
    publicOpts(),
  );
}

export const publicPaymentService = {
  getPublicInvoice: (token: string) => {
    return apiService.get<PublicInvoiceResponse>(`/invoice-payment/${token}`, publicOpts());
  },

  createPaymentIntent,

  confirmPayment: (token: string, paymentId: string) => {
    return apiService.post<PaymentConfirmationResponse>(
      `/invoice-payment/${token}/payment-confirmation`,
      { payment_id: paymentId },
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
