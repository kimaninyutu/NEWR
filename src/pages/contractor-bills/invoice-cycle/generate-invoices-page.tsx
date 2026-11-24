import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "@/components/shared/form/button";
import { ArrowLeft } from "@/components/shared/icons";
import type { Column } from "@/components/shared/table";
import { BillPanel, TextAction } from "../shared/components";
import { BillReadTable } from "../shared/read-components";
import { billMoney } from "../shared/read-formatters";
import { billError } from "../shared/bill-error";
import { plural } from "@/utils/lib/plural";
import EditDraftDialog from "./edit-draft-dialog";
import CycleDraftActions from "./cycle-draft-actions";
import {
  cyclePeriod,
  shortPeriod,
  useCycleDrafts,
  useInvoiceCycle,
  type CycleDraftInvoice,
} from "./invoice-cycle";
import { billsRoutes } from "../routes";

export interface GeneratedState {
  generated?: number;
}

export default function GenerateInvoices() {
  const navigate = useNavigate();
  const { cycle, reload: reloadCycle } = useInvoiceCycle();
  const {
    drafts,
    loading,
    error: readError,
    reload,
    adjust,
    generate,
    prepare,
    regenerate,
    backfill,
  } = useCycleDrafts();
  // Everything starts selected; ids not yet loaded are dropped on use.
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<CycleDraftInvoice>();
  const [busy, setBusy] = useState(false);
  // A cycle action (prepare, regenerate, backfill) is replacing the drafts.
  const [updating, setUpdating] = useState(false);
  const locked = busy || updating;
  const [error, setError] = useState("");
  const selected = drafts.filter((draft) => !excluded.has(draft.invoice_id));
  const allSelected = drafts.length > 0 && selected.length === drafts.length;
  const toggle = (id: string) =>
    setExcluded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const checkboxClass =
    "mx-auto block size-5 shrink-0 cursor-pointer accent-(--color-text-active) disabled:cursor-not-allowed";
  const columns: Column<CycleDraftInvoice>[] = [
    {
      header: (
        <input
          type="checkbox"
          aria-label="Select all invoices"
          checked={allSelected}
          ref={(element) => {
            if (element)
              element.indeterminate = selected.length > 0 && !allSelected;
          }}
          disabled={locked || !drafts.length}
          onChange={() =>
            setExcluded(
              allSelected
                ? new Set(drafts.map((draft) => draft.invoice_id))
                : new Set(),
            )
          }
          className={checkboxClass}
        />
      ),
      render: (draft) => (
        <input
          type="checkbox"
          aria-label={`Select ${draft.contract_number}`}
          checked={!excluded.has(draft.invoice_id)}
          disabled={locked}
          onChange={() => toggle(draft.invoice_id)}
          className={checkboxClass}
        />
      ),
    },
    { header: "Contract number", render: (draft) => draft.contract_number },
    { header: "Contractor", render: (draft) => draft.contractor },
    {
      header: "Pay period",
      render: (draft) => shortPeriod(draft.period_start, draft.period_end),
    },
    {
      header: "Amount",
      render: (draft) => billMoney(draft.amount, draft.currency),
    },
    { header: "Status", render: () => "Ready" },
    {
      header: "",
      render: (draft) =>
        locked ? null : (
          <TextAction onClick={() => setEditing(draft)}>Edit</TextAction>
        ),
    },
  ];
  const submit = async () => {
    if (locked || !selected.length) return;
    setBusy(true);
    setError("");
    try {
      const generated = await generate(
        selected.map((draft) => draft.invoice_id),
      );
      navigate(billsRoutes.payments, {
        state: { generated } satisfies GeneratedState,
      });
    } catch (failure) {
      setError(billError(failure));
      setBusy(false);
      // Another tab may have generated some of them; show what is left.
      reload();
    }
  };
  return (
    <div className="pt-4">
      <button
        type="button"
        aria-label="Go back"
        disabled={busy}
        onClick={() => navigate(billsRoutes.payments)}
        className="mb-6 p-2 sm:ml-16"
      >
        <ArrowLeft />
      </button>
      <header className="mx-auto mb-10 max-w-[880px] text-center">
        <h1 className="h6 text-(--color-text-heading)">Generate invoices</h1>
        <p className="mt-3 body-sm text-(--color-text-caption)">
          {cycle
            ? `${cyclePeriod(cycle, true)} · ${plural(cycle.active_contractors, "contractor")} ${cycle.active_contractors === 1 ? "was" : "were"} active in this cycle.`
            : ""}
        </p>
      </header>
      <CycleDraftActions
        disabled={busy || loading}
        onBusyChange={(running) => {
          setUpdating(running);
          // Prepare and backfill move the cycle the header describes.
          if (!running) reloadCycle();
        }}
        prepare={prepare}
        regenerate={regenerate}
        backfill={backfill}
      />
      <BillPanel>
        <BillReadTable
          rows={drafts}
          columns={columns}
          loading={loading}
          error={readError}
          onRetry={reload}
          keyExtractor={(draft) => draft.invoice_id}
          emptyTitle="No invoices to generate"
          emptyDescription="Prepare the current cycle or bill a past period to create draft invoices."
          renderMobileCard={(draft) => (
            <div className="space-y-3 py-4">
              <div className="flex items-center justify-between gap-4 body-sm">
                <span>{draft.contract_number}</span>
                <span>{columns[0].render?.(draft)}</span>
              </div>
              <dl className="space-y-3">
                {columns.slice(2, 6).map((column, index) => (
                  <div
                    key={index}
                    className="flex justify-between gap-4 body-sm"
                  >
                    <dt className="text-(--color-text-caption)">
                      {column.header}
                    </dt>
                    <dd className="text-right">{column.render?.(draft)}</dd>
                  </div>
                ))}
              </dl>
              {!locked && (
                <TextAction onClick={() => setEditing(draft)}>
                  Edit invoice
                </TextAction>
              )}
            </div>
          )}
        />
      </BillPanel>
      {error && (
        <p
          role="alert"
          className="mx-auto mt-5 max-w-[560px] text-center body-sm text-(--color-text-error)"
        >
          {error}
        </p>
      )}
      <Button
        size="SMALL"
        className="mx-auto mt-14 min-w-58"
        disabled={locked || loading || !selected.length}
        onClick={() => void submit()}
      >
        {busy
          ? "Generating..."
          : `Generate ${plural(selected.length, "invoice")}`}
      </Button>
      {editing && (
        <EditDraftDialog
          invoice={editing}
          onClose={() => setEditing(undefined)}
          onSave={async (adjustment) => {
            await adjust(editing, adjustment);
            setEditing(undefined);
          }}
        />
      )}
    </div>
  );
}
