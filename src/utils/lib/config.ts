interface RuntimeConfig {
  apiUrl: string;
  googleClientId: string;
}

export const getConfig = (): RuntimeConfig => ({
  apiUrl: import.meta.env.VITE_API_URL || "",
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
});
