export interface ApiOptions {
  showToast?: boolean;
  trackLoading?: boolean;
  skipAuth?: boolean;
  skipTokenRefresh?: boolean;
  params?: Record<string, unknown>;
  baseURL?: string;
}

declare module "axios" {
  interface AxiosRequestConfig {
    meta?: ApiOptions;
    _retry?: boolean;
  }
}
