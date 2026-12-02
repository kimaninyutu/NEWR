import { contractorBillsService } from "@/api/services/contractor-bills.service";
import { useBusinessRead, type ReadParams } from "@/api/hooks/use-business-read";

export const useContractorRead = <T>(resource: string, params?: ReadParams) =>
  useBusinessRead<T>(
    contractorBillsService.read,
    resource,
    params,
    "Select a business to view contractor bills.",
  );
