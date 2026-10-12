import { createApiClient } from "./api-client";
import type { ApiOptions } from "./api-options";

export const axiosInstance = createApiClient(() => store);

import { store } from "./store/store";
import type {
  SubmitBusinessResponse,
  AddOwnerResponse,
  PresignedUrlResponse,
  RegisterFilesResponse,
  RegisterDocumentResponse,
  SubmitReviewResponse,
  OnboardingProgressResponse,
  OnboardingMetadataResponse,
} from "./types/kyb.types";
import type { LoginResponse } from "./types/user.types";

// Typed generic wrapper — mirrors ApiService methods exactly
export const apiService = {
  get: <T>(endpoint: string, options?: ApiOptions) =>
    axiosInstance.get<T>(endpoint, { meta: options }),

  post: <T>(endpoint: string, data: unknown, options?: ApiOptions) =>
    axiosInstance.post<T>(endpoint, data, { meta: options }),

  put: <T>(endpoint: string, data: unknown, options?: ApiOptions) =>
    axiosInstance.put<T>(endpoint, data, { meta: options }),

  patch: <T>(endpoint: string, data: unknown, options?: ApiOptions) =>
    axiosInstance.patch<T>(endpoint, data, { meta: options }),

  delete: <T>(endpoint: string, options?: ApiOptions) =>
    axiosInstance.delete<T>(endpoint, { meta: options }),

  deleteWithBody: <T>(endpoint: string, body: unknown, options?: ApiOptions) =>
    axiosInstance.delete<T>(endpoint, { data: body, meta: options }),

  // Auth-specific shortcuts (skipAuth + skipTokenRefresh by default)
  sso: (credentials: unknown) =>
    axiosInstance.post("/auth/sso", credentials, {
      meta: { skipAuth: true, skipTokenRefresh: true },
    }),
  login: (credentials: unknown) =>
    axiosInstance.post("/auth/login", credentials, {
      meta: { skipAuth: true, skipTokenRefresh: true },
    }),

  // Completes a login that returned two_fa_required. `code` accepts a
  // 6-digit authenticator/email code or a 10-character backup code.
  loginTwoFa: (data: { challenge_token: string; code: string }) =>
    apiService.post<LoginResponse>("/auth/login/2fa", data, {
      skipAuth: true,
      skipTokenRefresh: true,
    }),

  signup: (userData: unknown) =>
    axiosInstance.post("/auth/register", userData, {
      meta: { skipAuth: true, skipTokenRefresh: true },
    }),

  forgotPassword: (email: string) =>
    axiosInstance.post(
      "/auth/forgot-password",
      { email },
      {
        meta: { skipAuth: true, skipTokenRefresh: true },
      },
    ),
  resendLink: (email: string) =>
    axiosInstance.post(
      "/auth/resend-verification",
      { email },
      {
        meta: { skipAuth: true, skipTokenRefresh: true },
      },
    ),

  verifyEmail: (token: string) =>
    axiosInstance.post(
      `/auth/verify-email/${token}`,
      {},
      {
        meta: { skipAuth: true, skipTokenRefresh: true },
      },
    ),
  verifyResetToken: (token: string) =>
    axiosInstance.post(
      `/auth/verify-reset-token/${token}`,
      {},
      {
        meta: { skipAuth: true, skipTokenRefresh: true },
      },
    ),

  resetPassword: (userData: unknown) =>
    axiosInstance.post("/auth/reset-password", userData, {
      meta: { skipAuth: true, skipTokenRefresh: true },
    }),

  logout: () =>
    axiosInstance.post("/auth/logout", undefined, {
      meta: { skip401Redirect: true },
    }),
};

export const kybService = {
  // Step 1 - Register the Business
  submitBusinessDetails: (data: unknown) =>
    apiService.post<SubmitBusinessResponse>("/onboarding", data, {
      skipAuth: false,
      skipTokenRefresh: false,
    }),

  // Step 1b - Update Business Details (after registration, before KYC submit)
  updateBusinessDetails: (businessId: string, data: unknown) =>
    apiService.patch<SubmitBusinessResponse>(
      `/onboarding/${businessId}`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 2 - Add Beneficial Owners
  submitBusinessOwners: (businessId: string, data: unknown) =>
    apiService.post<AddOwnerResponse>(
      `/onboarding/${businessId}/owners`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 2b - Update Beneficial Owner
  updateBusinessOwner: (businessId: string, ownerId: string, data: unknown) =>
    apiService.patch<AddOwnerResponse>(
      `/onboarding/${businessId}/owners/${ownerId}`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 2c - Delete Beneficial Owner
  deleteBusinessOwner: (businessId: string, ownerId: string) =>
    apiService.delete<{ status: string; message: string }>(
      `/onboarding/${businessId}/owners/${ownerId}`,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 3a - Owner Presigned URL
  getOwnerFileUrl: (
    businessId: string,
    ownerId: string,
    data: { file_category: string },
  ) =>
    apiService.post<PresignedUrlResponse>(
      `/onboarding/${businessId}/owners/${ownerId}/files/presigned-url`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 3b - Register Owner Files
  registerOwnerFiles: (businessId: string, ownerId: string, data: unknown) =>
    apiService.post<RegisterFilesResponse>(
      `/onboarding/${businessId}/owners/${ownerId}/files`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 4a - KYB Document Presigned URL
  getDocumentFileUrl: (businessId: string, data: { file_category: string }) =>
    apiService.post<PresignedUrlResponse>(
      `/onboarding/${businessId}/documents/presigned-url`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 4b - Register KYB Document
  registerDocument: (businessId: string, data: unknown) =>
    apiService.post<RegisterDocumentResponse>(
      `/onboarding/${businessId}/documents`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 5 - Submit for Verification
  submitKybReview: (businessId: string, data: { ownership_attested: boolean }) =>
    apiService.post<SubmitReviewResponse>(
      `/onboarding/${businessId}/submit`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Recover Session / Poll KYB Status
  getKybStatus: (businessId: string) =>
    apiService.get<SubmitBusinessResponse>(`/onboarding/${businessId}`, {
      skipAuth: false,
      skipTokenRefresh: false,
    }),

  // Recover active session by polling the general onboarding / status endpoints
  getCurrentStatus: () =>
    apiService.get<SubmitBusinessResponse>("/onboarding/status", {
      skipAuth: false,
      skipTokenRefresh: false,
    }),

  getCurrentOnboarding: () =>
    apiService.get<SubmitBusinessResponse>("/onboarding", {
      skipAuth: false,
      skipTokenRefresh: false,
    }),

  getOnboardingProgress: () =>
    apiService.get<OnboardingProgressResponse>("/onboarding/progress", {
      skipAuth: false,
      skipTokenRefresh: false,
    }),

  getOnboardingMetadata: () =>
    apiService.get<OnboardingMetadataResponse>("/onboarding/metadata", {
      skipAuth: false,
      skipTokenRefresh: false,
    }),
};
