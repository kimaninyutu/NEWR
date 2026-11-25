import { useMemo } from "react";
import { useSelector } from "react-redux";
import { payrollService } from "@/api/services/payroll.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";

/**
 * Payroll writes for the selected business. Screens that write are only
 * reachable after a read for the same business succeeded, so it is set.
 */
export function usePayrollApi() {
  const businessId = useSelector(selectBusinessId) ?? "";
  return useMemo(
    () => ({
      post: <T>(resource: string, body: unknown) =>
        payrollService.post<T>(resource, body, businessId),
      patch: <T>(resource: string, body: unknown) =>
        payrollService.patch<T>(resource, body, businessId),
      remove: <T>(resource: string) => payrollService.remove<T>(resource, businessId),
    }),
    [businessId],
  );
}
