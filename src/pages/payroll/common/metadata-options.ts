import type { SelectOption } from "@/components/shared/form/select";
import type { PayrollOption } from "@/utils/lib/types/payroll.types";

/** A payroll metadata option list as select options; empty until it has loaded. */
export const metadataOptions = (options: PayrollOption[] | undefined): SelectOption[] =>
  options?.map(({ key, label }) => ({ value: key, label })) ?? [];
