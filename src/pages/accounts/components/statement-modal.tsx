import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import Button from "@/components/shared/form/button";
import { CloseIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { useToast } from "@/utils/hooks/useToast";
import { statementService } from "@/api/services/statement.service";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { selectAuthUser } from "@/utils/lib/store/auth-store/authSlice";
import { getErrorMessage } from "@/utils/lib/error-utils";
import type { WalletData } from "@/utils/lib/types/wallet.types";
import type { Statement } from "@/utils/lib/types/statement.types";

const POLL_INTERVAL_MS = 3000;
const POLL_MAX_MS = 60000;

type Preset = "30d" | "3m" | "6m" | "12m" | "custom";

const PRESETS: { key: Preset; label: string }[] = [
  { key: "30d", label: "Last 30 days" },
  { key: "3m", label: "Last 3 months" },
  { key: "6m", label: "Last 6 months" },
  { key: "12m", label: "Last 12 months" },
  { key: "custom", label: "Custom" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const toISODate = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const shiftMonths = (d: Date, months: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(d.getDate(), lastDay));
  return target;
};

const parseISODate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Earliest allowed start for a given end: end - 12 months + 1 day.
const earliestStart = (end: string) => {
  const d = shiftMonths(parseISODate(end), -12);
  d.setDate(d.getDate() + 1);
  return toISODate(d);
};

const presetRange = (preset: Exclude<Preset, "custom">) => {
  const today = new Date();
  const end = toISODate(today);
  let start: Date;
  if (preset === "30d") {
    start = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - 30,
    );
  } else {
    const months = preset === "3m" ? 3 : preset === "6m" ? 6 : 12;
    start = shiftMonths(today, -months);
  }
  const startStr = toISODate(start);
  const min = earliestStart(end);
  return { start: startStr < min ? min : startStr, end };
};

const formatDay = (s: string) =>
  parseISODate(s).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const STATUS_BADGE: Record<
  Statement["status"],
  { label: string; className: string }
> = {
  pending: { label: "Preparing", className: "bg-[#FFF4DB] text-[#B27B00]" },
  completed: { label: "Ready", className: "bg-[#E3F7EA] text-[#1B8A47]" },
  failed: { label: "Failed", className: "bg-[#FFE5E5] text-[#FF4B4B]" },
};

const dateInputClass =
  "w-full border border-[#DFDFEA] rounded px-[10px] py-2 bg-white text-sm text-(--color-text-body) focus:outline-none focus:border-primary";

interface StatementModalProps {
  wallet: WalletData;
}

const StatementModal = ({ wallet }: StatementModalProps) => {
  const { closeModal } = useModal();
  const { showError } = useToast();
  const businessId = useSelector(selectBusinessId);
  const email = useSelector(selectAuthUser)?.email;

  const [preset, setPreset] = useState<Preset>("3m");
  const [range, setRange] = useState(() => presetRange("3m"));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [notice, setNotice] = useState("");

  const [statements, setStatements] = useState<Statement[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [pollKey, setPollKey] = useState(0);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const statementsRef = useRef<Statement[]>([]);
  useEffect(() => {
    statementsRef.current = statements;
  }, [statements]);

  const today = toISODate(new Date());
  const hasPending = statements.some((s) => s.status === "pending");

  const loadList = useCallback(async () => {
    if (!businessId) return;
    try {
      const res = await statementService.getStatements(
        { account_id: wallet.account_id, limit: 10 },
        businessId,
      );
      setStatements(res.data.data.results);
      setPollKey((k) => k + 1);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setListLoading(false);
    }
  }, [businessId, wallet.account_id, showError]);

  useEffect(() => {
    void Promise.resolve().then(loadList);
  }, [loadList]);

  // Poll pending statements every 3s for up to 60s; restarts on each list load.
  useEffect(() => {
    if (!hasPending || !businessId) return;
    const startedAt = Date.now();
    let inFlight = false;
    let cancelled = false;

    const timer = setInterval(async () => {
      if (Date.now() - startedAt >= POLL_MAX_MS) {
        clearInterval(timer);
        return;
      }
      if (inFlight) return;
      inFlight = true;
      try {
        const pendingIds = statementsRef.current
          .filter((s) => s.status === "pending")
          .map((s) => s.statement_id);
        const updated = await Promise.all(
          pendingIds.map((id) =>
            statementService
              .getStatementById(id, businessId)
              .then((r) => r.data.data)
              .catch(() => null),
          ),
        );
        if (cancelled) return;
        setStatements((prev) =>
          prev.map(
            (s) => updated.find((u) => u?.statement_id === s.statement_id) ?? s,
          ),
        );
      } finally {
        inFlight = false;
      }
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
    // statementsRef is read at tick time; restart only on a new list load.
  }, [pollKey, hasPending, businessId]);

  const selectPreset = (p: Preset) => {
    setPreset(p);
    setErrors({});
    if (p !== "custom") setRange(presetRange(p));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    const { start, end } = range;
    if (!start) next.start_date = "Start date is required.";
    if (!end) next.end_date = "End date is required.";
    if (start && end) {
      if (end > today) next.end_date = "End date cannot be in the future.";
      else if (start > end)
        next.start_date = "Start date must be on or before the end date.";
      else if (start < earliestStart(end))
        next.start_date = "The period can be at most 12 months.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!businessId || submitting || !validate()) return;
    setSubmitting(true);
    setNotice("");
    try {
      await statementService.requestStatement(
        {
          account_id: wallet.account_id,
          start_date: range.start,
          end_date: range.end,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        },
        businessId,
      );
      setNotice(
        `We're preparing your statement. We'll email it to ${email ?? "you"} and you can download it below.`,
      );
      await loadList();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const serverErrors = err.response?.data?.errors as
          | Record<string, string | string[]>
          | undefined;
        if (err.response?.status === 429) setRateLimited(true);
        if (serverErrors && typeof serverErrors === "object") {
          const mapped: Record<string, string> = {};
          Object.entries(serverErrors).forEach(([k, v]) => {
            mapped[k] = Array.isArray(v) ? v[0] : v;
          });
          setErrors(mapped);
        }
      }
      showError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openUrl = (url: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleDownload = async (statement: Statement) => {
    if (!businessId) return;
    const FIVE_MIN_MS = 5 * 60 * 1000;
    if (
      statement.download_url &&
      statement.download_url_expires_at &&
      new Date(statement.download_url_expires_at).getTime() - new Date().getTime() >
        FIVE_MIN_MS
    ) {
      openUrl(statement.download_url);
      return;
    }

    // Open synchronously to stay inside the user gesture (popup blockers).
    const win = window.open("", "_blank");
    setDownloadingId(statement.statement_id);
    try {
      const res = await statementService.getStatementById(
        statement.statement_id,
        businessId,
      );
      const url = res.data.data.download_url;
      if (!url) {
        win?.close();
        showError("The statement is not available for download yet.");
        return;
      }
      if (win) win.location.href = url;
      else openUrl(url);
    } catch (err) {
      win?.close();
      showError(getErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const walletLabel = `${wallet.currency} · ${
    wallet.account_number ?? wallet.iban ?? wallet.account_name ?? "Wallet"
  }`;

  return (
    <div className="bg-white rounded w-full max-w-[520px] flex flex-col max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between px-6 pt-6 pb-2">
        <div className="flex flex-col gap-1">
          <h2 className="h6 text-(--color-text-heading)">Account statement</h2>
          <span className="body-sm text-(--color-text-caption)">
            {walletLabel}
          </span>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={closeModal}
          className="p-1 hover:bg-[#FFE5E5] rounded transition-colors text-[#FF4B4B] -mr-1 mt-0.5">
          <CloseIcon color="currentColor" />
        </button>
      </div>

      <div className="flex flex-col gap-4 px-6 pb-6 pt-2">
        <div className="flex flex-col gap-2">
          <span className="body-sm font-semibold text-(--color-text-heading)">
            Period
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => selectPreset(p.key)}
                className={`px-3 h-8 rounded-[20px] text-[13px] font-medium border transition-colors cursor-pointer ${
                  preset === p.key
                    ? "bg-[#3C329D] text-white border-[#3C329D]"
                    : "bg-white text-(--color-text-body) border-[#DFDFEA] hover:bg-[#EEEEF4]"
                }`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {preset === "custom" ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 body-sm text-(--color-text-body)">
              Start date
              <input
                type="date"
                value={range.start}
                max={today}
                onChange={(e) =>
                  setRange((r) => ({ ...r, start: e.target.value }))
                }
                className={dateInputClass}
              />
              {errors.start_date && (
                <span className="text-xs text-[#FF4B4B]">
                  {errors.start_date}
                </span>
              )}
            </label>
            <label className="flex flex-col gap-1 body-sm text-(--color-text-body)">
              End date
              <input
                type="date"
                value={range.end}
                max={today}
                onChange={(e) =>
                  setRange((r) => ({ ...r, end: e.target.value }))
                }
                className={dateInputClass}
              />
              {errors.end_date && (
                <span className="text-xs text-[#FF4B4B]">
                  {errors.end_date}
                </span>
              )}
            </label>
          </div>
        ) : (
          <span className="body-sm text-(--color-text-caption)">
            {formatDay(range.start)} – {formatDay(range.end)}
          </span>
        )}

        {(errors.account_id || errors.timezone) && (
          <span className="text-xs text-[#FF4B4B]">
            {errors.account_id ?? errors.timezone}
          </span>
        )}
        {preset !== "custom" && (errors.start_date || errors.end_date) && (
          <span className="text-xs text-[#FF4B4B]">
            {errors.start_date ?? errors.end_date}
          </span>
        )}

        {notice && (
          <p className="body-sm text-[#1B8A47] bg-[#E3F7EA] rounded px-3 py-2">
            {notice}
          </p>
        )}

        <Button
          className="w-full normal-case"
          onClick={handleSubmit}
          disabled={submitting || rateLimited}>
          {submitting ? "Requesting..." : "Request statement"}
        </Button>
        {rateLimited && (
          <span className="text-xs text-(--color-text-caption)">
            You have reached the hourly limit. Please try again later.
          </span>
        )}

        <div className="flex flex-col gap-2 pt-2 border-t border-[#EEEEF4]">
          <span className="body-sm font-semibold text-(--color-text-heading)">
            Recent statements
          </span>
          {listLoading ? (
            <span className="body-sm text-(--color-text-caption)">
              Loading...
            </span>
          ) : statements.length === 0 ? (
            <span className="body-sm text-(--color-text-caption)">
              No statements yet.
            </span>
          ) : (
            <ul className="flex flex-col divide-y divide-[#EEEEF4]">
              {statements.map((s) => {
                const badge = STATUS_BADGE[s.status];
                return (
                  <li
                    key={s.statement_id}
                    className="flex items-center justify-between gap-3 py-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="body-sm font-medium text-(--color-text-heading)">
                        {formatDay(s.start_date)} – {formatDay(s.end_date)}
                      </span>
                      <span className="text-xs text-(--color-text-caption)">
                        Requested{" "}
                        {new Date(s.created_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {s.status === "failed" && " · Please try again"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-[20px] text-xs font-medium ${badge.className}`}>
                        {badge.label}
                      </span>
                      {s.status === "completed" && (
                        <button
                          type="button"
                          onClick={() => handleDownload(s)}
                          disabled={downloadingId === s.statement_id}
                          className="text-[13px] font-semibold text-(--color-text-active) underline cursor-pointer disabled:opacity-60">
                          {downloadingId === s.statement_id
                            ? "Opening..."
                            : "Download"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatementModal;
