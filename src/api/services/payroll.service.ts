import { apiService } from "@/utils/lib/api";
import type { ReadParams } from "@/api/hooks/use-business-read";
import type { ApiEnvelope } from "@/utils/lib/types/api.types";

const path = (businessId: string, resource: string) =>
  `/${encodeURIComponent(businessId)}/payroll/${resource}`;

/** `/v1/business/{business_id}/payroll */
export const payrollService = {
  read: <T>(resource: string, businessId: string, params: ReadParams = {}) =>
    apiService.get<ApiEnvelope<T>>(path(businessId, resource), { params }),
  /** A file the API answers as text, such as a CSV, not an envelope (axios keeps non-JSON as a string). */
  readText: (resource: string, businessId: string) =>
    apiService.get<string>(path(businessId, resource)),
  post: <T>(resource: string, body: unknown, businessId: string) =>
    apiService.post<ApiEnvelope<T>>(path(businessId, resource), body),
  put: <T>(resource: string, body: unknown, businessId: string) =>
    apiService.put<ApiEnvelope<T>>(path(businessId, resource), body),
  patch: <T>(resource: string, body: unknown, businessId: string) =>
    apiService.patch<ApiEnvelope<T>>(path(businessId, resource), body),
  remove: <T>(resource: string, businessId: string) =>
    apiService.delete<ApiEnvelope<T>>(path(businessId, resource)),
};
