import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


export const formatFileSize = (bytes?: number) => {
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
export const formatDateToYyyyMmDd = (dateStr?: string | null): string | null => {
  if (!dateStr) return null;
  if (dateStr.includes("T")) return dateStr.split("T")[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  
  let parts = [dateStr];
  if (dateStr.includes("-")) parts = dateStr.split("-");
  else if (dateStr.includes("/")) parts = dateStr.split("/");

  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
    }
    if (parts[2].length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }

  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split("T")[0];
  }
  return dateStr;
};

export const sanitizePhoneNumber = (phone: string) => {
  if (!phone) return "";
  let sanitized = phone.replace(/[\s\-()]/g, "");
  if (sanitized.startsWith("+2340")) {
    sanitized = "+234" + sanitized.slice(5);
  }
  return sanitized;
};
