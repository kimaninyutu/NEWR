import Button from "@/components/shared/form/button";

interface PayRunEmptyStateProps {
  onCreateSchedule: () => void;
}

export const PayRunEmptyState = ({
  onCreateSchedule,
}: PayRunEmptyStateProps) => (
  <div className="flex min-h-[calc(100vh-190px)] flex-col items-center justify-center gap-6 text-center">
    <img src="/assets/wallet.svg" alt="" className="h-16 w-16" />
    <div className="space-y-3">
      <h1 className="h5 text-[#1D1A27]">No Pay Run Schedule Created</h1>
      <p className="mx-auto max-w-[346px] body-sm text-left text-[#514A68]">
        For each pay group, you have to first create a pay run schedule. You can
        then process the next pay run.
      </p>
    </div>
    <Button size="SMALL" onClick={onCreateSchedule}>Create Pay run Schedule</Button>
  </div>
);
