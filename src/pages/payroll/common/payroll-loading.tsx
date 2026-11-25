import { RollaLoader } from "@/components/shared/rolla-loader";

/** Centred loader while a payroll screen reads its data. */
export const PayrollLoading = ({ label }: { label: string }) => (
  <div className="grid place-items-center py-24" role="status" aria-label={label}>
    <RollaLoader />
  </div>
);
