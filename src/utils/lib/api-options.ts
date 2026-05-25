export interface ApiOptions {
  showToast?: boolean;
  trackLoading?: boolean;
  skipAuth?: boolean;
  skipTokenRefresh?: boolean;
}

declare module "axios" {
  interface AxiosRequestConfig {
    meta?: ApiOptions;
    _retry?: boolean;
  }
}
