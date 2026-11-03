// Carries "where the user was" through session-expired → login → 2FA so they
// land back on the same page after signing in again, instead of the dashboard.

const REDIRECT_PARAM = "redirect";

/** The current in-app location (path + query + hash). */
export const currentPath = (loc: { pathname: string; search: string; hash: string } = window.location) =>
  `${loc.pathname}${loc.search}${loc.hash}`;

/** Appends `?redirect=<from>` to an auth path, skipping it for the dashboard or auth pages. */
export const withRedirect = (path: string, from: string | null | undefined) => {
  const safe = sanitizeRedirect(from);
  if (safe === "/") return path;
  return `${path}?${REDIRECT_PARAM}=${encodeURIComponent(safe)}`;
};

/** Reads the redirect target from a query string, falling back to the dashboard. */
export const getRedirect = (search: string) =>
  sanitizeRedirect(new URLSearchParams(search).get(REDIRECT_PARAM));

// Only same-origin app paths are allowed: blocks open redirects such as
// "//evil.com" or "https://evil.com", and loops back into /auth pages.
const sanitizeRedirect = (value: string | null | undefined) => {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/";
  }
  if (value === "/auth" || value.startsWith("/auth/")) return "/";
  return value;
};
