import axios from "axios";
import { getConfig } from "./config";
import type { AppStore } from "./store/create-store";
import { clearAuthUser } from "./store/auth-store/authSlice";
import { clearBusinessData } from "./store/business-store/businessSlice";
import { currentPath, withRedirect } from "./auth-redirect";

export interface ApiNavigation {
  pathname: () => string;
  /** Path + query + hash, used to send the user back after logging in again. */
  currentPath: () => string;
  replace: (path: string) => void;
}

export const browserNavigation: ApiNavigation = {
  pathname: () => window.location.pathname,
  currentPath: () => currentPath(),
  replace: (path) => window.location.replace(path),
};

export function createApiClient(
  getStore: () => AppStore,
  navigation: ApiNavigation = browserNavigation,
) {
  const client = axios.create();
  // Dynamically apply the runtime base URL on every request
  client.interceptors.request.use((config) => {
    config.baseURL = config.meta?.baseURL || getConfig().apiUrl;

    // Lift query params from meta into axios config
    if (config.meta?.params) {
      config.params = { ...config.meta.params, ...config.params };
    }

    // Attach the token from Redux store unless skipAuth is true
    const token = getStore().getState().auth.token;

    if (token && !config.meta?.skipAuth) {
      if (typeof config.headers.set === "function") {
        config.headers.set("Authorization", `Bearer ${token}`);
      } else {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  });

  // Handle 401 Unauthorized globally
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const isPublicRequest = error.config?.meta?.skipAuth === true;
      const skipRedirect = error.config?.meta?.skip401Redirect === true;

      if (error.response?.status === 401 && !isPublicRequest && !skipRedirect) {
        // Capture the page before clearing auth, so the user can be sent back
        // here after logging in again.
        const from = navigation.currentPath();

        getStore().dispatch(clearAuthUser());
        getStore().dispatch(clearBusinessData());

        // Explain the automatic logout before asking the user to sign in again.
        if (!navigation.pathname().startsWith("/auth/")) {
          navigation.replace(withRedirect("/auth/session-expired", from));
        }
      }
      return Promise.reject(error);
    },
  );

  return client;
}
