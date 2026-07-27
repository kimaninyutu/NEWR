import { apiService } from "@/utils/lib/api";
import type {
  CreateInvoicePayload,
  UpdateInvoicePayload,
  Invoice,
  PaymentOptionResponse,
  InvoiceClient,
  CreateClientPayload,
  UpdateClientPayload,
  InvoiceListResponse,
  LogoUploadUrlResponse,
} from "@/utils/lib/types/invoice.types";

export interface ClientListResponse {
  status: "success" | "error";
  data: {
    clients: InvoiceClient[];
    stats: {
      total_clients: number;
      rolla_users: number;
    };
    pagination: {
      page: number;
      limit: number;
      total: number;
    };
  };
}

export interface ClientSingleResponse {
  status: "success" | "error";
  data: InvoiceClient;
}

export const invoiceService = {
  // Invoice endpoints
  listInvoices: (
    businessId: string,
    params?: {
      status?: string;
      date_from?: string;
      date_to?: string;
      page?: number;
      limit?: number;
    },
  ) =>
    apiService.get<InvoiceListResponse>(`/${businessId}/invoices`, { params }),

  getInvoice: (businessId: string, invoiceId: string) =>
    apiService.get<{ status: string; data: Invoice }>(
      `/${businessId}/invoices/${invoiceId}`,
    ),

  deleteInvoice: (businessId: string, invoiceId: string) =>
    apiService.delete<{ status: string }>(
      `/${businessId}/invoices/${invoiceId}`,
    ),

  voidInvoice: (businessId: string, invoiceId: string, reason?: string) =>
    apiService.post<{ status: string; data: Invoice }>(
      `/${businessId}/invoices/${invoiceId}/void`,
      { reason },
    ),

  getInvoicePdf: (businessId: string, invoiceId: string) =>
    apiService.post<{ status: string; data: { url: string } }>(
      `/${businessId}/invoices/${invoiceId}/pdf`,
      {},
    ),

  getPaymentOptions: (businessId: string) => {
    return apiService.get<{ status: string; data: PaymentOptionResponse }>(
      `/${businessId}/invoices/payment-options`,
    );
  },

  createInvoice: (businessId: string, data: CreateInvoicePayload) => {
    return apiService.post<{ status: string; message?: string; data: Invoice }>(
      `/${businessId}/invoices`,
      data,
    );
  },

  updateInvoice: (
    businessId: string,
    invoiceId: string,
    data: UpdateInvoicePayload,
  ) => {
    return apiService.patch<{
      status: string;
      message?: string;
      data: Invoice;
    }>(`/${businessId}/invoices/${invoiceId}`, data);
  },

  sendInvoice: (businessId: string, invoiceId: string) => {
    return apiService.post<{ status: string; message?: string; data: Invoice }>(
      `/${businessId}/invoices/${invoiceId}/send`,
      {},
    );
  },

  uploadLogo: (businessId: string, file: File) => {
    const formData = new FormData();
    formData.append("logo", file);
    return apiService.post<{ status: string; data: { url: string } }>(
      `/${businessId}/invoices/logo`,
      formData,
    );
  },

  // Presigned upload: PUT the file to upload_url with the same Content-Type,
  // then use public_url as logo_url on create/update. Expires in 15 minutes.
  getLogoUploadUrl: (businessId: string, contentType: string) =>
    apiService.post<LogoUploadUrlResponse>(
      `/${businessId}/invoices/logo/upload-url`,
      { content_type: contentType },
    ),

  // Client endpoints
  listClients: (
    businessId: string,
    params?: { page?: number; limit?: number },
  ) =>
    apiService.get<ClientListResponse>(`/${businessId}/invoice-clients`, {
      params,
    }),

  getClient: (businessId: string, clientId: string) =>
    apiService.get<ClientSingleResponse>(
      `/${businessId}/invoice-clients/${clientId}`,
    ),

  createClient: (businessId: string, data: CreateClientPayload) =>
    apiService.post<ClientSingleResponse>(
      `/${businessId}/invoice-clients`,
      data,
    ),

  updateClient: (
    businessId: string,
    clientId: string,
    data: UpdateClientPayload,
  ) =>
    apiService.patch<ClientSingleResponse>(
      `/${businessId}/invoice-clients/${clientId}`,
      data,
    ),

  deleteClient: (businessId: string, clientId: string) =>
    apiService.delete(`/${businessId}/invoice-clients/${clientId}`),

  approvePayment: (businessId: string, invoiceId: string, paymentId: string, data: { note?: string; transaction_id?: string }) =>
    apiService.post<{ status: string; data: import("@/utils/lib/types/invoice.types").Payment }>(
      `/${businessId}/invoices/${invoiceId}/payments/${paymentId}/approve`,
      data,
    ),

  rejectPayment: (businessId: string, invoiceId: string, paymentId: string, data: { note?: string }) =>
    apiService.post<{ status: string; data: import("@/utils/lib/types/invoice.types").Payment }>(
      `/${businessId}/invoices/${invoiceId}/payments/${paymentId}/reject`,
      data,
    ),

  previewTotals: (
    businessId: string,
    data: {
      currency: string;
      tax_rate_bps?: number;
      discount_rate_bps?: number;
      line_items: Array<{
        description: string;
        quantity: string;
        unit_amount: string;
      }>;
    },
  ) => {
    return apiService.post<{
      status: string;
      data: {
        subtotal_minor: string;
        discount_minor: string;
        tax_minor: string;
        total_minor: string;
        lines: unknown[];
      };
    }>(`/${businessId}/invoices/totals`, data);
  },
};
