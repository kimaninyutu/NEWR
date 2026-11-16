export interface ApiOptions {
  showToast?: boolean;
  trackLoading?: boolean;
  skipAuth?: boolean;
  skipTokenRefresh?: boolean;
  /** Authenticated request whose own 401 is business logic, not session expiry — don't log the user out or redirect. */
  skip401Redirect?: boolean;
  params?: Record<string, unknown>;
  /** Default true: a GET that fails for lack of a connection in the dashboard is held and replayed on reconnect. Set false for background polls so they just fail. */
  holdWhenOffline?: boolean;
  baseURL?: string;
}

declare module "axios" {
  interface AxiosRequestConfig {
    meta?: ApiOptions;
    _retry?: boolean;
  }
}
