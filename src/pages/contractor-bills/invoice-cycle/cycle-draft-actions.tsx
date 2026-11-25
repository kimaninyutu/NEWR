import { useState } from "react";
import Button from "@/components/shared/form/button";
import { plural } from "@/utils/lib/plural";
import { BillConfirm } from "../shared/components";
import { billError } from "../shared/bill-error";
import BackfillDialog from "./backfill-dialog";
import {
  prepareSkipReasons,
  type BackfillRange,
  type BackfillResult,
  type PrepareResult,
  type PrepareSkip,
  type RegenerateResult,
} from "./invoice-cycle";

interface Notice {
  message: string;
  skipped?: PrepareSkip[];
}

const drafts = (count: number) => plural(count, "draft invoice");

// Ways to fill the Generate screen besides waiting for a cycle to end:
// prepare the current cycle now, reprice drafts after a rate change, or bill
// past periods. Each shows what it did beneath the buttons.
export default function CycleDraftActions({
  disabled,
  onBusyChange,
  prepare,
  regenerate,
  backfill,
}: {
  disabled: boolean;
  onBusyChange: (busy: boolean) => void;
  prepare: () => Promise<PrepareResult>;
  regenerate: () => Promise<RegenerateResult>;
  backfill: (range: BackfillRange) => Promise<BackfillResult>;
}) {
  const [dialog, setDialog] = useState<"prepare" | "backfill">();
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<Notice>();
  const [error, setError] = useState("");
  // Runs an action; failures reach the caller so a dialog can show them.
  const track = async <T,>(action: () => Promise<T>) => {
    setRunning(true);
    onBusyChange(true);
    setError("");
    setNotice(undefined);
    try {
      return await action();
    } finally {
      setRunning(false);
      onBusyChange(false);
    }
  };
  const runPrepare = async () => {
    try {
      const result = await track(prepare);
      setDialog(undefined);
      setNotice({
        message: result.prepared
          ? `${drafts(result.prepared)} prepared.`
          : "No current cycles were ready to prepare.",
        skipped: result.skipped,
      });
    } catch (failure) {
      setError(billError(failure));
    }
  };
  const runRegenerate = async () => {
    try {
      const result = await track(regenerate);
      setNotice({
        message: result.regenerated
          ? `${drafts(result.regenerated)} repriced at the current rates.`
          : "All drafts are already at the current rates.",
      });
    } catch (failure) {
      setError(billError(failure));
    }
  };
  const runBackfill = async (range: BackfillRange) => {
    const result = await track(() => backfill(range));
    setDialog(undefined);
    setNotice({
      message: result.created
        ? `${drafts(result.created)} created for past periods.`
        : "Every period in that range is already billed.",
    });
  };
  const blocked = disabled || running;
  return (
    <div className="mb-6">
      <div className="flex flex-wrap justify-start gap-3">
        <Button
          size="SMALL"
          color="WHITE"
          disabled={blocked}
          onClick={() => {
            setError("");
            setDialog("prepare");
          }}
        >
          Prepare current cycle
        </Button>
        <Button
          size="SMALL"
          color="WHITE"
          disabled={blocked}
          onClick={() => void runRegenerate()}
        >
          {running && !dialog ? "Regenerating..." : "Regenerate drafts"}
        </Button>
        <Button
          size="SMALL"
          color="WHITE"
          disabled={blocked}
          onClick={() => setDialog("backfill")}
        >
          Bill a past period
        </Button>
      </div>
      {error && !dialog && (
        <p
          role="alert"
          className="mt-4 whitespace-pre-line body-xs text-(--color-text-error)"
        >
          {error}
        </p>
      )}
      {notice && (
        <div role="status" className="mt-4 body-xs">
          <p>{notice.message}</p>
          {!!notice.skipped?.length && (
            <>
              <p className="mt-2 text-(--color-text-caption)">Not prepared:</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-(--color-text-caption)">
                {notice.skipped.map((skip) => (
                  <li key={skip.hire_id}>
                    {skip.contract_number}: {prepareSkipReasons[skip.reason]}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {dialog === "prepare" && (
        <BillConfirm
          title="Prepare current cycle"
          details={[
            ["Contractors", "Every contractor whose cycle has started"],
          ]}
          confirmLabel="Prepare drafts"
          busyLabel="Preparing..."
          busy={running}
          error={error}
          onClose={() => setDialog(undefined)}
          onConfirm={() => void runPrepare()}
        >
          Each contractor&apos;s current cycle closes now as a draft invoice for
          its full period, so it can be generated before the cycle ends. The
          next cycle starts after it. This can&apos;t be undone.
        </BillConfirm>
      )}
      {dialog === "backfill" && (
        <BackfillDialog
          onClose={() => setDialog(undefined)}
          onSubmit={runBackfill}
        />
      )}
    </div>
  );
}
