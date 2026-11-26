import { useState } from "react";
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

const dateInputClass =
  "w-full border border-[#DFDFEA] rounded px-[10px] py-2 bg-white text-sm text-(--color-text-body) focus:outline-none focus:border-primary";

interface StatementModalProps {
  wallet: WalletData;
}

const StatementModal = ({ wallet }: StatementModalProps) => {
  const { closeModal } = useModal();
  const { showError, showSuccess } = useToast();
  const businessId = useSelector(selectBusinessId);
  const email = useSelector(selectAuthUser)?.email;

  const [preset, setPreset] = useState<Preset>("3m");
  const [range, setRange] = useState(() => presetRange("3m"));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);

  const today = toISODate(new Date());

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
    try {
      const res = await statementService.requestStatement(
        {
          account_id: wallet.account_id,
          start_date: range.start,
          end_date: range.end,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        },
        businessId,
      );
      showSuccess(
        res.data.message ||
          `We'll email your statement to ${email ?? "you"} shortly.`,
      );
      closeModal();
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
      </div>
    </div>
  );
};

export default StatementModal;
