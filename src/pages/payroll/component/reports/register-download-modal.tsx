import { useState } from "react";
import { apiError } from "@/api/hooks/api-error";
import { RollaLoader } from "@/components/shared/rolla-loader";
import type { PayrollRunListItem, PayrollRunsPage } from "@/utils/lib/types/payroll.types";
import { ModalShell } from "../../common/modal-shell";
import { runCycle } from "../../common/pay-run-display";
import { usePayrollApi } from "../../common/use-payroll-api";
import { usePayrollRead } from "../../common/use-payroll-read";

/** Runs that paid someone, so have a register. */
const PAID = new Set(["processed", "partially_failed", "completed"]);

/** The latest runs to choose from; older registers are rarely needed here. */
const RECENT_RUNS = 50;

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const saveCsv = (csv: string, fileName: string) => {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/**
 * "Payroll Register" → Download: pick a paid run, and its register (one row
 * per employee and a totals row) is saved as a CSV.
 */
export const RegisterDownloadModal = () => {
  const payroll = usePayrollApi();
  const runs = usePayrollRead<PayrollRunsPage>("runs", { page: 1, limit: RECENT_RUNS });
  const [downloading, setDownloading] = useState<string>();
  const [error, setError] = useState("");
  const paid = runs.data?.runs.filter((run) => PAID.has(run.status));

  const download = (run: PayrollRunListItem) => {
    setDownloading(run.run_id);
    setError("");
    payroll
      .readText(`runs/${encodeURIComponent(run.run_id)}/register`)
      .then(
        ({ data }) =>
          saveCsv(data, `payroll-register-${slug(run.schedule.name)}-${run.pay_date}.csv`),
        (failure) => setError(apiError(failure)),
      )
      .finally(() => setDownloading(undefined));
  };

  return (
    <ModalShell title="Payroll Register">
      <p className="body-sm text-[#363146]">
        Choose a pay run to download every employee&rsquo;s pay on it as a spreadsheet (CSV).
      </p>

      <div className="mt-5 max-h-[50vh] space-y-2 overflow-y-auto">
        {runs.error && (
          <p role="alert" className="body-sm text-(--color-text-error)">
            {runs.error}
          </p>
        )}
        {runs.loading && (
          <p role="status" className="body-sm text-[#514A68]">
            Loading pay runs…
          </p>
        )}
        {paid?.length === 0 && (
          <p className="body-sm text-[#514A68]">No pay run has been paid yet.</p>
        )}
        {paid?.map((run) => (
          <button
            key={run.run_id}
            type="button"
            disabled={downloading !== undefined}
            onClick={() => download(run)}
            className="flex w-full items-center justify-between rounded border border-[#EEEEF4] px-4 py-3 text-left hover:border-[#3C329D] disabled:opacity-50">
            <span className="body-sm-semibold text-[#1D1A27]">{run.schedule.name}</span>
            {downloading === run.run_id ? (
              <span role="status" aria-label="Downloading register">
                <RollaLoader size={20} />
              </span>
            ) : (
              <span className="body-xs text-[#514A68]">{runCycle(run)}</span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-4 body-sm text-(--color-text-error)">
          {error}
        </p>
      )}
    </ModalShell>
  );
};
