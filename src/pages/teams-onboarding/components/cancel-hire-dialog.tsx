import { useRef, useState } from "react";
import Modal from "@/components/shared/modal";
import Textarea from "@/components/shared/form/textarea";
import Button from "@/components/shared/form/button";
import { hiringService } from "@/api/services/hiring.service";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { Hire } from "@/utils/lib/types/hiring.types";

export default function CancelHireDialog({
  hire,
  businessId,
  onClose,
  onCancelled,
}: {
  hire: Hire;
  businessId: string;
  onClose: () => void;
  onCancelled: (hire: Hire) => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  async function cancel() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const { data } = await hiringService.cancelHire(
        hire.hire_id,
        { reason: reason.trim() || undefined },
        businessId,
      );
      onCancelled(data.data.hire);
    } catch (failure) {
      try {
        const { data } = await hiringService.getHire(hire.hire_id, businessId);
        if (data.data.hire.status === "cancelled") {
          onCancelled(data.data.hire);
          return;
        }
      } catch {
        /* Keep the original cancellation error. */
      }
      setError(getErrorMessage(failure));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!busy) onClose();
      }}
      closeOnOutsideClick={!busy}
      className="max-w-[400px] p-6"
    >
      <div role="dialog" aria-modal="true" aria-labelledby="cancel-hire-title">
        <h2 id="cancel-hire-title" className="body-lg-semibold">
          Cancel hire
        </h2>
        <p className="my-5 body-sm">
          Cancel onboarding for {hire.full_name ?? "this hire"}? Their
          invitation link will stop working.
        </p>
        <Textarea
          name="cancellation_reason"
          label="Reason"
          optional
          maxLength={500}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            setError("");
          }}
          disabled={busy}
        />
        {error && (
          <p role="alert" className="mt-3 body-xs text-(--color-text-error)">
            {error}
          </p>
        )}
        <div className="mt-6 grid w-full grid-cols-2 gap-3">
          <Button color="WHITE" onClick={onClose} disabled={busy}>
            Back
          </Button>

          <Button onClick={() => void cancel()} disabled={busy}>
            {busy ? "Cancelling…" : "Cancel Hire"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
