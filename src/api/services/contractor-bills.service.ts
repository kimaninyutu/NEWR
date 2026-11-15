import { apiService } from "@/utils/lib/api";
import type {
  ContractorBillsResponse,
  BillUpload,
} from "@/utils/lib/types/contractor-bills.types";

export const billHireResource = (hireId: string, resource: string) =>
  `${encodeURIComponent(hireId)}/${resource}`;
const path = (businessId: string, resource: string) =>
  `/${encodeURIComponent(businessId)}/hires/${resource}`;
export const contractorBillsService = {
  read: <T>(
    resource: string,
    businessId: string,
    params: Record<string, string | number | undefined> = {},
  ) =>
    apiService.get<ContractorBillsResponse<T>>(path(businessId, resource), {
      params,
    }),
  post: <T>(resource: string, body: unknown, businessId: string) =>
    apiService.post<ContractorBillsResponse<T>>(
      path(businessId, resource),
      body,
    ),
  patch: <T>(resource: string, body: unknown, businessId: string) =>
    apiService.patch<ContractorBillsResponse<T>>(
      path(businessId, resource),
      body,
    ),
  remove: (resource: string, body: unknown, businessId: string) =>
    apiService.deleteWithBody<ContractorBillsResponse<unknown>>(
      path(businessId, resource),
      body,
    ),
  upload: async (
    resource: string,
    file: File,
    businessId: string,
  ): Promise<BillUpload> => {
    const reference = {
      file_name: file.name,
      content_type: file.type || "application/octet-stream",
      size_bytes: file.size,
    };
    const response = await contractorBillsService.post<{
      upload_url: string;
      file_key: string;
      method: string;
      headers: Record<string, string>;
    }>(resource, reference, businessId);
    const slot = response.data.data;
    const uploaded = await fetch(slot.upload_url, {
      method: slot.method,
      headers: slot.headers,
      body: file,
    });
    if (!uploaded.ok)
      throw new Error(
        "The attachment could not be uploaded. Please try again.",
      );
    return { ...reference, file_key: slot.file_key };
  },
};
