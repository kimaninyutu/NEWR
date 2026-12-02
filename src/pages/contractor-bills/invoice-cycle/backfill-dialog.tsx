import { useForm } from "react-hook-form";
import Input from "@/components/shared/form/input";
import { BillDialog, BillFormActions } from "../shared/components";
import { localDate } from "@/utils/lib/dates";
import { useDialogSubmit } from "@/api/hooks/use-dialog-submit";
import type { BackfillRange } from "./invoice-cycle";

const FIELDS = ["from", "to"] as const;

function yesterday() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return localDate(date);
}

// Bills past periods that were never invoiced: every cycle overlapping the
// range becomes a ready draft. Periods already invoiced are skipped.
export default function BackfillDialog({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (range: BackfillRange) => Promise<void>;
}) {
  const latest = yesterday();
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<BackfillRange>({ defaultValues: { from: "", to: latest } });
  const { busy, error, submit } = useDialogSubmit(setError, FIELDS);
  const close = () => {
    if (!busy) onClose();
  };
  return (
    <BillDialog title="Bill a past period" onClose={close}>
      <p className="-mt-2 mb-6 body-sm text-(--color-text-body)">
        Creates draft invoices for past cycles that were never billed. Periods
        that already have an invoice are skipped.
      </p>
      <form
        className="space-y-6"
        onSubmit={(event) => void handleSubmit(submit(onSubmit))(event)}
      >
        <fieldset disabled={busy} className="grid gap-6 sm:grid-cols-2">
          <Input
            label="From"
            type="date"
            max={latest}
            {...register("from", { required: "Choose the first day" })}
            errorMessage={errors.from?.message}
          />
          <Input
            label="To"
            type="date"
            max={latest}
            {...register("to", {
              required: "Choose the last day",
              validate: {
                past: (value) => value <= latest || "Choose a day before today",
                ordered: (value) =>
                  value >= getValues("from") ||
                  "Choose a day on or after the first day",
              },
            })}
            errorMessage={errors.to?.message}
          />
        </fieldset>
        <BillFormActions
          busy={busy}
          error={error}
          submitLabel="Create drafts"
          busyLabel="Creating..."
          onCancel={close}
        />
      </form>
    </BillDialog>
  );
}
