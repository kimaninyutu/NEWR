interface RuntimeConfig {
  apiUrl: string;
  googleClientId: string;
  /**
   * How the banking partner's terms page opens. It refuses to be framed on localhost, so the dev
   * server redirects; staging and production builds embed it in an iframe.
   */
  partnerTermsMode: "iframe" | "redirect";
}

const partnerTermsMode = (): RuntimeConfig["partnerTermsMode"] => {
  const configured = import.meta.env.VITE_PARTNER_TERMS_MODE;
  if (configured === "iframe" || configured === "redirect") return configured;
  return import.meta.env.DEV ? "redirect" : "iframe";
};

export const getConfig = (): RuntimeConfig => ({
  apiUrl: import.meta.env.VITE_API_URL || "",
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
  partnerTermsMode: partnerTermsMode(),
});
