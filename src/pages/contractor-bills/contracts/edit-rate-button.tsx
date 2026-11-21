import { useState } from "react";
import { PenIcon } from "@/components/shared/icons";
import { hiringService } from "@/api/services/hiring.service";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { Hire, HireMetadata } from "@/utils/lib/types/hiring.types";
import { HiringMetadataContext } from "@/pages/teams/hooks/hiring-form-context";
import EditJobDialog from "@/pages/teams/member/components/edit-job-dialog";

// The pencil beside the contract's total: edits the contractor's pay through
// the same compensation dialog as the Job details tab on the Team page. The
// hire and hiring metadata are only loaded once it is clicked.
export default function EditRateButton({
  hireId,
  businessId,
  latestEffectiveDate,
  disabled,
  onError,
  onUpdated,
}: {
  hireId: string;
  businessId?: string | null;
  /** The open cycle's last day, the latest a rate change can start. */
  latestEffectiveDate?: string;
  disabled?: boolean;
  onError: (message: string) => void;
  onUpdated: () => void;
}) {
  const [editing, setEditing] = useState<{
    hire: Hire;
    metadata: HireMetadata;
  }>();
  const [loading, setLoading] = useState(false);
  const open = async () => {
    if (loading || !businessId) return;
    setLoading(true);
    onError("");
    try {
      const [hire, metadata] = await Promise.all([
        hiringService.getHire(hireId, businessId),
        hiringService.getMetadata(undefined, businessId),
      ]);
      const value = {
        hire: hire.data.data.hire,
        metadata: metadata.data.data,
      };
      // Same rule as the Job details tab.
      if (
        value.hire.status !== "active" ||
        !value.metadata.active_editable_fields.includes("compensation")
      )
        onError("The pay for this contract can't be changed right now.");
      else setEditing(value);
    } catch (failure) {
      onError(getErrorMessage(failure));
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <button
        type="button"
        aria-label="Edit pay amount"
        aria-busy={loading}
        disabled={disabled || loading}
        onClick={() => void open()}
        className="shrink-0 cursor-pointer p-1 transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-5"
      >
        <PenIcon />
      </button>
      {editing && (
        <HiringMetadataContext.Provider value={editing.metadata}>
          <EditJobDialog
            hire={editing.hire}
            section="compensation"
            latestEffectiveDate={latestEffectiveDate}
            onClose={() => setEditing(undefined)}
            onUpdate={onUpdated}
          />
        </HiringMetadataContext.Provider>
      )}
    </>
  );
}
