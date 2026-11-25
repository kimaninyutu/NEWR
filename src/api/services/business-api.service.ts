import { apiService } from "@/utils/lib/api";
import type { ReadParams } from "@/api/hooks/use-business-read";
import type { ApiEnvelope } from "@/utils/lib/types/api.types";

/** Reads any `/{business_id}/{resource}` route, for use with useBusinessRead. */
export const businessApi = {
  read: <T>(resource: string, businessId: string, params: ReadParams = {}) =>
    apiService.get<ApiEnvelope<T>>(
      `/${encodeURIComponent(businessId)}/${resource}`,
      { params },
    ),
};
