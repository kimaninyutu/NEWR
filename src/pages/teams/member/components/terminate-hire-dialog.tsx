import { useRef, useState } from "react";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";
import { hiringService } from "@/api/services/hiring.service";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { Hire } from "@/utils/lib/types/hiring.types";

export default function TerminateHireDialog({
  hire,
  businessId,
  onClose,
  onComplete,
}: {
  hire: Hire;
  businessId: string;
  onClose: () => void;
  onComplete: (hire: Hire) => void;
}) {
  const [reason, setReason] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const writing = useRef(false);
  async function submit() {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      const { data } = await hiringService.terminateHire(
        hire.hire_id,
        {
          reason: reason.trim() || undefined,
          last_working_day: date || undefined,
        },
        businessId,
      );
      onComplete(data.data.hire);
    } catch (failure) {
      try {
        const { data } = await hiringService.getHire(hire.hire_id, businessId);
        if (data.data.hire.status === "terminated") {
          onComplete(data.data.hire);
          return;
        }
      } catch {
        /* Show the original error if recovery is unavailable. */
      }
      setError(getErrorMessage(failure));
    } finally {
      writing.current = false;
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
      className="max-w-[440px] p-6"
    >
      <form
        aria-label="Deactivate profile"
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <h2 className="body-lg-semibold">Deactivate Profile</h2>
        <p className="body-sm">
          End {hire.full_name}'s active contract? They will be notified by email
          and retain read access to their profile.
        </p>
        <fieldset disabled={busy} className="space-y-5">
          <Textarea
            name="reason"
            label="Reason"
            optional
            maxLength={500}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError("");
            }}
          />
          <Input
            name="last_working_day"
            label="Last working day"
            type="date"
            optional
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setError("");
            }}
          />
        </fieldset>
        {error && (
          <p role="alert" className="body-sm text-red-500">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" color="WHITE" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Deactivating…" : "Deactivate"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
