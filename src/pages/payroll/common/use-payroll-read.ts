import { payrollService } from "@/api/services/payroll.service";
import { useBusinessRead, type ReadParams } from "@/api/hooks/use-business-read";

export const usePayrollRead = <T>(resource: string | null, params?: ReadParams) =>
  useBusinessRead<T>(
    payrollService.read,
    resource,
    params,
    "Select a business to view payroll.",
  );
