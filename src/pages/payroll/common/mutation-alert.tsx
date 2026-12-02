import Button from "@/components/shared/form/button";

/** Re-reads the latest state after a write whose outcome is unknown, so it can be tried again. */
export const RefreshStatusButton = ({ onClick }: { onClick: () => void }) => (
  <Button size="SMALL" color="WHITE" className="normal-case" onClick={onClick}>
    Refresh status
  </Button>
);

interface MutationAlertProps {
  error: string;
  /** The write may have gone through: offer to refresh before trying again. */
  uncertain: boolean;
  onRefreshStatus: () => void;
}

/** Why a write failed, with a way to refresh the status when its outcome is unknown. */
export const MutationAlert = ({ error, uncertain, onRefreshStatus }: MutationAlertProps) =>
  error ? (
    <div className="flex flex-wrap items-center gap-4">
      <p role="alert" className="body-sm text-(--color-text-error)">
        {error}
      </p>
      {uncertain && <RefreshStatusButton onClick={onRefreshStatus} />}
    </div>
  ) : null;
