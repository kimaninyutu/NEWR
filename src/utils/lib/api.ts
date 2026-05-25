import axios from "axios";
import { getConfig } from "./config";
import type { ApiOptions } from "./api-options";

export const axiosInstance = axios.create();

// Dynamically apply the runtime base URL on every request
axiosInstance.interceptors.request.use((config) => {
  config.baseURL = getConfig().apiUrl;
  return config;
});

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
  login: (credentials: unknown) =>
    axiosInstance.post("/auth/login", credentials, {
      meta: { skipAuth: true, skipTokenRefresh: true },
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
  rendLink: (email: string) =>
    axiosInstance.post(
      "/auth/resend-verification",
      { email },
      {
        meta: { skipAuth: true, skipTokenRefresh: true },
      },
    ),

  verifyEmail: (token: string) =>
    axiosInstance.post(`/auth/verify-email/${token}`, {}, {
      meta: { skipAuth: true, skipTokenRefresh: true },
    }),
};
