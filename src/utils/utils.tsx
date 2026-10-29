import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Country } from "country-state-city";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatFileSize = (bytes?: number | null) => {
  if (bytes === undefined || bytes === null) return "Unknown size";
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(k)),
    sizes.length - 1,
  );
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

// Best-effort helper to normalize date strings to YYYY-MM-DD for the backend
export const formatDateToYyyyMmDd = (
  dateStr?: string | null,
): string | null => {
  if (!dateStr) return null;
  if (dateStr.includes("T")) return dateStr.split("T")[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;

  let parts = [dateStr];
  if (dateStr.includes("-")) parts = dateStr.split("-");
  else if (dateStr.includes("/")) parts = dateStr.split("/");

  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[0]}-${parts[1].padStart(2, "0")}-${parts[2].padStart(2, "0")}`;
    }
    if (parts[2].length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
    }
  }

  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split("T")[0];
  }
  return dateStr;
};

// Scrolls to top on state-driven step changes (e.g. a wizard's local
// currentStep) that don't touch the URL, so route-based scroll reset
// (DashboardLayout) doesn't cover them. Pass a containerId when the
// scrollable element isn't the window (e.g. DashboardLayout's <main>).
export const scrollToTop = (containerId?: string) => {
  if (containerId) {
    document.getElementById(containerId)?.scrollTo({ top: 0 });
  } else {
    window.scrollTo({ top: 0 });
  }
};

export const sanitizePhoneNumber = (phone: string) => {
  if (!phone) return "";
  let sanitized = phone.replace(/[\s\-()]/g, "");
  if (sanitized.startsWith("+2340")) {
    sanitized = "+234" + sanitized.slice(5);
  }
  return sanitized;
};

/**
 * Splits an E.164 phone string (e.g. "+2348012345678") into the local number
 * and the ISO2 country code (e.g. { phone: "8012345678", phone_country_code: "NG" }).
 * Required by the updated onboarding API which no longer accepts pre-formatted E.164.
 */
export const parsePhoneForApi = (
  phone: string,
): { phone: string; phone_country_code: string } => {
  if (!phone) return { phone: "", phone_country_code: "NG" };
  const cleaned = phone.startsWith("+") ? phone : `+${phone}`;
  const countries = Country.getAllCountries();
  const sorted = [...countries].sort(
    (a, b) => b.phonecode.length - a.phonecode.length,
  );
  const match = sorted.find((c) => cleaned.startsWith(`+${c.phonecode}`));
  if (match) {
    const localNumber = cleaned.slice(match.phonecode.length + 1);
    return { phone: localNumber, phone_country_code: match.isoCode };
  }
  return { phone: cleaned, phone_country_code: "NG" };
};

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0]?.toUpperCase())
    .join("");


export const humanizeKey = (key?: string | null) =>
  key
    ? key
        .split("_")
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ")
    : "";
