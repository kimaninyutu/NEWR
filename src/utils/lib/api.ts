/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import type {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { getConfig } from "./config";
import type { ApiOptions } from "./api-options";

export const axiosInstance = axios.create();

import { getStoreState, store } from "./store/store";
import { expireSession, isIdle, refreshAccessToken } from "./session";
import { connectionLost } from "./store/network-store/networkSlice";
import { isConnectionError } from "./error-utils";
import { canReachServer, isConnectionWatched } from "./connection";
import type {
  SubmitBusinessResponse,
  UpdateOwnerResponse,
  PresignedUrlResponse,
  RegisterFilesResponse,
  RegisterDocumentResponse,
  SubmitReviewResponse,
  OnboardingProgressResponse,
  OnboardingMetadataResponse,
} from "./types/kyb.types";
import type { LoginResponse } from "./types/user.types";

// Dynamically apply the runtime base URL on every request
axiosInstance.interceptors.request.use((config) => {
  config.baseURL = config.meta?.baseURL || getConfig().apiUrl;

  // Lift query params from meta into axios config
  if (config.meta?.params) {
    config.params = { ...config.meta.params, ...config.params };
  }

  // Attach the token from Redux store unless skipAuth is true
  const token = getStoreState().auth.token;

  if (token && !config.meta?.skipAuth) {
    if (typeof config.headers.set === "function") {
      config.headers.set("Authorization", `Bearer ${token}`);
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

let sessionExpiry: Promise<void> | null = null;

// "No reply" can also be a CORS failure or a blocked request while the
// internet works, so only show No Connection once the server itself can't be
// reached. One check is shared by every load that fails at the same time.
// Resolves true when this check put the No Connection screen up.
let connectionCheck: { epoch: number; done: Promise<boolean> } | null = null;
const confirmConnectionLost = () => {
  // A check that started before the last recovery or page change is stale and
  // must not put the screen back over the page now showing.
  const startedAt = getStoreState().network.epoch;
  if (connectionCheck?.epoch === startedAt) return connectionCheck.done;

  const done = canReachServer().then((reachable) => {
    const stale = getStoreState().network.epoch !== startedAt;
    if (reachable || stale) return false;
    store.dispatch(connectionLost());
    return true;
  });
  connectionCheck = { epoch: startedAt, done };
  void done.finally(() => {
    if (connectionCheck?.done === done) connectionCheck = null;
  });
  return done;
};

// Resolves true once the connection is back, or false if the user moved to
// another page (or left the dashboard) first and the load is no longer wanted.
const waitForConnection = () =>
  new Promise<boolean>((resolve) => {
    const start = getStoreState().network;
    const unsubscribe = store.subscribe(() => {
      const now = getStoreState().network;
      if (now.retryKey === start.retryKey && now.epoch === start.epoch) return;
      unsubscribe();
      resolve(now.retryKey !== start.retryKey);
    });
  });

// Identical loads held at the same time share one replay, so a load fired
// repeatedly while offline goes out once on reconnect, not once per attempt.
const heldLoads = new Map<string, Promise<AxiosResponse>>();
const holdKey = (config: InternalAxiosRequestConfig) =>
  JSON.stringify([config.baseURL, config.url, config.params]);

const holdUntilReconnect = (error: AxiosError) => {
  const config = error.config!;
  const key = holdKey(config);
  const held = heldLoads.get(key);
  if (held) return held;

  const replay = waitForConnection()
    .then((back) =>
      back ? axiosInstance.request(config) : Promise.reject(error),
    )
    .finally(() => heldLoads.delete(key));
  heldLoads.set(key, replay);
  return replay;
};

// Handle 401 Unauthorized globally: refresh once and retry, else expire the session
axiosInstance.interceptors.response.use(
  // Recovery only comes from a reachability check (Try again, the automatic
  // check or the browser's online event), never from an unrelated reply.
  (response) => response,
  async (error) => {
    // A page load that can't reach the backend shows No Connection. The load
    // is held, not failed, and replayed when the connection returns, so the
    // page never shows its own error for it and keeps whatever was typed.
    // Failed saves keep their form on screen and surface the error as a toast.
    if (
      isConnectionError(error) &&
      error.config &&
      (error.config.method ?? "get").toLowerCase() === "get"
    ) {
      // Outside the dashboard nothing can bring a held load back, so fail
      // straight away instead of waiting on a reachability check.
      if (!isConnectionWatched()) return Promise.reject(error);

      const lost =
        getStoreState().network.isOffline || (await confirmConnectionLost());
      // Background polls opt out of holding: their next tick fetches fresh
      // data, so holding every tick would only replay them in a burst.
      if (!lost || error.config.meta?.holdWhenOffline === false) {
        return Promise.reject(error);
      }
      return holdUntilReconnect(error);
    }

    const config = error.config;
    const isPublicRequest = config?.meta?.skipAuth === true;
    const skipRedirect = config?.meta?.skip401Redirect === true;

    if (error.response?.status === 401 && !isPublicRequest && !skipRedirect) {
      const idle = isIdle();
      const sentAuth = String(
        config?.headers?.Authorization ?? config?.headers?.get?.("Authorization") ?? "",
      );
      const currentToken = getStoreState().auth.token;
      const canRefresh =
        !!getStoreState().auth.refreshToken &&
        !config?._retry &&
        config?.meta?.skipTokenRefresh !== true &&
        !idle;

      if (canRefresh) {
        config._retry = true;
        // another request already refreshed: just retry with the new token
        if (currentToken && sentAuth && sentAuth !== `Bearer ${currentToken}`) {
          return axiosInstance(config);
        }
        const outcome = await refreshAccessToken();
        // "rejected" already expired the session; "failed" keeps it for a later retry
        if (outcome === "ok") return axiosInstance(config);
        return Promise.reject(error);
      }

      // Legacy sessions (no refresh token), retried requests and idle sessions end here.
      // One shared expiry so concurrent 401s don't each redirect.
      if (!sessionExpiry) {
        sessionExpiry = expireSession(idle ? "idle" : "expired");
      }

      try {
        await sessionExpiry;
      } finally {
        sessionExpiry = null;
      }
    }
    return Promise.reject(error);
  },
);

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

  // Owners come from Didit; global wallet top-ups can still add provider-only details.
  updateBusinessOwner: (businessId: string, ownerId: string, data: unknown) =>
    apiService.patch<UpdateOwnerResponse>(
      `/onboarding/${businessId}/owners/${ownerId}`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Owner Presigned URL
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

  // Register Owner Files
  registerOwnerFiles: (businessId: string, ownerId: string, data: unknown) =>
    apiService.post<RegisterFilesResponse>(
      `/onboarding/${businessId}/owners/${ownerId}/files`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // KYB Document Presigned URL
  getDocumentFileUrl: (businessId: string, data: { file_category: string }) =>
    apiService.post<PresignedUrlResponse>(
      `/onboarding/${businessId}/documents/presigned-url`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Register KYB Document
  registerDocument: (businessId: string, data: unknown) =>
    apiService.post<RegisterDocumentResponse>(
      `/onboarding/${businessId}/documents`,
      data,
      { skipAuth: false, skipTokenRefresh: false },
    ),

  // Step 2 - Submit for Verification; returns the Didit link to continue in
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
