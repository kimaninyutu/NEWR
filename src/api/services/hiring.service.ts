import { apiService } from "@/utils/lib/api";
import type {
  HireMetadataResponse,
  HireCountryConfigurationResponse,
  HireDocumentPresignedUrlRequest,
  HireDocumentPresignedUrlResponse,
  HireDocumentInput,
  OnboardingDocumentPresignedUrlRequest,
  OnboardingDocumentPresignedUrlResponse,
  OnboardingDocumentInput,
  HireDraftInput,
  CreateHireRequest,
  CreateHireResponse,
  UpdateHireRequest,
  ListHiresQuery,
  ListHiresResponse,
  GetHireResponse,
  SendHireInvitationResponse,
  HireSignatureInput,
  HireSignatureUploadInput,
  HirePdf,
  BaseResponse,
} from "@/utils/lib/types/hiring.types";

// Presigned uploads go straight to the storage provider (not our API), so a
// plain fetch is used instead of apiService — no auth header, no baseURL.
const putFileToPresignedUrl = async (
  url: string,
  method: string,
  headers: Record<string, string>,
  file: File,
) => {
  const res = await fetch(url, { method, headers, body: file });
  if (!res.ok) {
    throw new Error(`Document upload failed with status ${res.status}`);
  }
};

export const hiringService = {
  getSignaturePresignedUrl: (
    hireId: string,
    data: HireSignatureUploadInput,
    businessId: string,
    addendum = false,
  ) =>
    apiService.post<HireDocumentPresignedUrlResponse>(
      `/${businessId}/hires/${hireId}/${addendum ? "addendum/" : ""}signature/presigned-url`,
      data,
    ),

  uploadSignature: async (
    hireId: string,
    file: File,
    businessId: string,
    addendum = false,
  ) => {
    if (file.type !== "image/png" || file.size > 1024 * 1024)
      throw new Error("Drawn signatures must be PNG files up to 1 MB.");
    const response = await hiringService.getSignaturePresignedUrl(
      hireId,
      {
        file_name: file.name,
        content_type: "image/png",
        size_bytes: file.size,
      },
      businessId,
      addendum,
    );
    const { upload_url, file_key, method, headers } = response.data.data;
    await putFileToPresignedUrl(upload_url, method, headers, file);
    return {
      file_key,
      file_name: file.name,
      content_type: "image/png" as const,
      size_bytes: file.size,
    };
  },

  signAgreement: (
    hireId: string,
    data: HireSignatureInput,
    businessId: string,
  ) =>
    apiService.post<CreateHireResponse>(
      `/${businessId}/hires/${hireId}/signature`,
      data,
    ),

  getAgreementPdf: (hireId: string, businessId: string) =>
    apiService.get<BaseResponse<HirePdf>>(
      `/${businessId}/hires/${hireId}/agreement/pdf`,
    ),

  getAddendumPdf: (hireId: string, businessId: string) =>
    apiService.get<BaseResponse<HirePdf>>(
      `/${businessId}/hires/${hireId}/addendum/pdf`,
    ),

  signAddendum: (
    hireId: string,
    data: HireSignatureInput,
    businessId: string,
  ) =>
    apiService.post<CreateHireResponse>(
      `/${businessId}/hires/${hireId}/addendum/sign`,
      data,
    ),

  getMetadata: (_: undefined, businessId: string) =>
    apiService.get<HireMetadataResponse>(`/${businessId}/hires/metadata`),

  getCountryConfiguration: (country: string, businessId: string) =>
    apiService.get<HireCountryConfigurationResponse>(
      `/${businessId}/hires/metadata/countries/${encodeURIComponent(country)}`,
    ),

  getDocumentPresignedUrl: (
    data: HireDocumentPresignedUrlRequest,
    businessId: string,
  ) =>
    apiService.post<HireDocumentPresignedUrlResponse>(
      `/${businessId}/hires/documents/presigned-url`,
      data,
    ),

  createHire: (data: CreateHireRequest, businessId: string) =>
    apiService.post<CreateHireResponse>(`/${businessId}/hires`, data),

  // A draft may omit any form field, so it is typed and sent separately from
  // a full (submitted) create-hire request.
  saveDraft: (data: HireDraftInput, businessId: string) =>
    apiService.post<CreateHireResponse>(`/${businessId}/hires`, {
      ...data,
      status: "draft",
    }),

  listHires: (query: ListHiresQuery, businessId: string) =>
    apiService.get<ListHiresResponse>(`/${businessId}/hires`, {
      params: { ...query },
    }),

  getHire: (hireId: string, businessId: string) =>
    apiService.get<GetHireResponse>(`/${businessId}/hires/${hireId}`),

  // Partially updates a draft or an incomplete submitted hire, and finalizes
  // a draft when `status: "submitted"` is included — same hire_id throughout.
  updateHire: (hireId: string, data: UpdateHireRequest, businessId: string) =>
    apiService.patch<CreateHireResponse>(
      `/${businessId}/hires/${hireId}`,
      data,
    ),

  // Queues the onboarding invitation for a complete submitted hire. Creating
  // a hire never sends an invitation on its own — this must be called
  // explicitly once the hire is ready.
  sendInvitation: (hireId: string, businessId: string) =>
    apiService.post<SendHireInvitationResponse>(
      `/${businessId}/hires/${hireId}/invitation`,
      {},
    ),

  // Requests a presigned upload slot, PUTs the file to it, and returns the
  // document reference to embed in the create-hire payload.
  uploadDocument: async (
    file: File,
    category: string,
    businessId: string,
  ): Promise<HireDocumentInput> => {
    const presigned = await hiringService.getDocumentPresignedUrl(
      {
        file_name: file.name,
        content_type: file.type,
        category,
        size_bytes: file.size,
      },
      businessId,
    );
    const { upload_url, file_key, method, headers } = presigned.data.data;
    await putFileToPresignedUrl(upload_url, method, headers, file);

    return {
      category,
      file_key,
      file_name: file.name,
      content_type: file.type,
      size_bytes: file.size,
    };
  },

  getOnboardingDocumentPresignedUrl: (
    data: OnboardingDocumentPresignedUrlRequest,
    businessId: string,
  ) =>
    apiService.post<OnboardingDocumentPresignedUrlResponse>(
      `/${businessId}/hires/onboarding-documents/presigned-url`,
      data,
    ),

  // Same upload-then-reference flow as uploadDocument, but for the employee
  // onboarding-documents endpoint, which has no `category`.
  uploadOnboardingDocument: async (
    file: File,
    title: string,
    businessId: string,
  ): Promise<OnboardingDocumentInput> => {
    const presigned = await hiringService.getOnboardingDocumentPresignedUrl(
      {
        file_name: file.name,
        content_type: file.type,
        size_bytes: file.size,
      },
      businessId,
    );
    const { upload_url, file_key, method, headers } = presigned.data.data;
    await putFileToPresignedUrl(upload_url, method, headers, file);

    return {
      title,
      source_type: "upload",
      file_key,
      file_name: file.name,
      content_type: file.type,
      size_bytes: file.size,
    };
  },
};
