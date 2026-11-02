import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { Country } from "country-state-city";
import { format, isValid, parseISO } from "date-fns";
import { ResponsiveList } from "@/components/shared/responsive-list";
import type { Column } from "@/components/shared/table";
import { DotsIcon } from "@/components/shared/icons";
import { hiringService } from "@/api/services/hiring.service";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import {
  getPendingHireFormPath,
  getOnboardingDetailsPath,
} from "@/utils/lib/hiring-navigation";
import type { Hire, MetadataOption } from "@/utils/lib/types/hiring.types";
import { useHiringMetadata } from "../../teams/hooks/hiring-form-context";
import {
  canCancelHire,
  canRemindHire,
  statusColor,
} from "../onboarding-status";
import CancelHireDialog from "./cancel-hire-dialog";

const getNavigatePath = (hire: Hire) =>
  getPendingHireFormPath(hire) ?? getOnboardingDetailsPath(hire.hire_id);
const labelFor = (options: MetadataOption[], key: string) =>
  options.find((option) => option.key === key)?.label ?? key;
const actionable = (hire: Hire) =>
  [
    "finish_and_invite",
    "sign_addendum",
    "review_documents",
    "activate",
  ].includes(hire.required_action);

interface OnboardingTableProps {
  hires: Hire[];
  loading: boolean;
  isFiltered?: boolean;
  businessId: string;
  onActionComplete?: () => void;
}

export const OnboardingTable = ({
  hires,
  loading,
  isFiltered,
  businessId,
  onActionComplete,
}: OnboardingTableProps) => {
  const navigate = useNavigate();
  const metadata = useHiringMetadata();
  const { showSuccess, showError } = useToast();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Hire | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [menuPosition, setMenuPosition] = useState<{
    left: number;
    top?: number;
    bottom?: number;
  }>({ left: 0, top: 0 });
  const busy = useRef(false);
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (
        !menuRef.current?.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      )
        setOpenMenuId(null);
    };
    const closeOnScroll = (event: Event) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpenMenuId(null);
    };
    const closeOnResize = () => setOpenMenuId(null);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menuRef.current) {
        setOpenMenuId(null);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", closeOnScroll, true);
    window.addEventListener("resize", closeOnResize);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", closeOnScroll, true);
      window.removeEventListener("resize", closeOnResize);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
  async function remind(hire: Hire) {
    if (!canRemindHire(hire) || busy.current) return;
    busy.current = true;
    setSendingId(hire.hire_id);
    try {
      await hiringService.sendReminder(hire.hire_id, businessId);
      showSuccess("Reminder sent.");
      onActionComplete?.();
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      busy.current = false;
      setSendingId(null);
      setOpenMenuId(null);
    }
  }
  const country = (hire: Hire) =>
    Country.getCountryByCode(hire.country ?? "")?.name ?? hire.country ?? "—";
  const date = (hire: Hire) => {
    const parsed = hire.start_date ? parseISO(hire.start_date) : undefined;
    return parsed && isValid(parsed) ? format(parsed, "dd/MM/yyyy") : "—";
  };
  const action = (hire: Hire) => {
    const label = labelFor(metadata.required_actions, hire.required_action);
    return actionable(hire) ? (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          navigate(getNavigatePath(hire));
        }}
        className="font-medium text-(--color-text-active) hover:underline"
      >
        {label}
      </button>
    ) : (
      <span className="text-(--color-text-caption)">{label}</span>
    );
  };
  const menu = (hire: Hire) => (
    <div>
      <button
        type="button"
        aria-label={`Actions for ${hire.full_name ?? "hire"}`}
        aria-expanded={openMenuId === hire.hire_id}
        onClick={(event) => {
          event.stopPropagation();
          triggerRef.current = event.currentTarget;
          const bounds = event.currentTarget.getBoundingClientRect();
          const left = Math.max(
            8,
            Math.min(bounds.right - 192, window.innerWidth - 200),
          );
          setMenuPosition(
            window.innerHeight - bounds.bottom < 160
              ? { left, bottom: window.innerHeight - bounds.top + 4 }
              : { left, top: bounds.bottom + 4 },
          );
          setOpenMenuId((current) =>
            current === hire.hire_id ? null : hire.hire_id,
          );
        }}
        className="p-2"
      >
        <DotsIcon />
      </button>
    </div>
  );
  const activeHire = hires.find((hire) => hire.hire_id === openMenuId);
  const popup = activeHire ? (
    <div
      ref={menuRef}
      style={menuPosition}
      className="fixed z-40 max-h-[calc(100dvh-1rem)] w-48 overflow-y-auto rounded border border-(--color-secondary) bg-white p-2 shadow-lg"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="w-full px-4 py-2 text-left body-sm"
        onClick={() => navigate(getNavigatePath(activeHire))}
      >
        {activeHire.status === "draft" ? "Continue Draft" : "View Progress"}
      </button>
      {canRemindHire(activeHire) && (
        <button
          type="button"
          className="w-full px-4 py-2 text-left body-sm"
          disabled={!!sendingId}
          onClick={() => void remind(activeHire)}
        >
          {sendingId === activeHire.hire_id ? "Sending…" : "Send Reminder"}
        </button>
      )}
      {canCancelHire(activeHire) && (
        <button
          type="button"
          className="w-full px-4 py-2 text-left body-sm text-(--color-text-error)"
          disabled={!!sendingId}
          onClick={() => {
            setCancelling(activeHire);
            setOpenMenuId(null);
          }}
        >
          Cancel Hire
        </button>
      )}
    </div>
  ) : null;
  const columns: Column<Hire>[] = [
    { header: "Name", accessor: "full_name" },
    {
      header: "Employment Type",
      render: (hire) => labelFor(metadata.categories, hire.category ?? ""),
    },
    { header: "Country", render: country },
    { header: "Start Date", render: date },
    {
      header: "Status",
      render: (hire) => (
        <span className={`font-medium ${statusColor(hire.status)}`}>
          {labelFor(metadata.statuses, hire.status)}
        </span>
      ),
    },
    { header: "Required Action", render: action },
    { header: "", render: menu },
  ];
  if (loading)
    return (
      <div role="status" className="mt-8 space-y-3">
        <span className="sr-only">Loading hires</span>
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse rounded bg-(--color-secondary)"
          />
        ))}
      </div>
    );
  if (!hires.length)
    return (
      <div className="py-16 text-center">
        <p>{isFiltered ? "No results found" : "No hires yet"}</p>
        <p className="mt-2 body-sm text-(--color-text-caption)">
          {isFiltered
            ? "Try adjusting your search or filters"
            : "Add your first hire to get started"}
        </p>
      </div>
    );
  return (
    <>
      <ResponsiveList
        data={hires}
        columns={columns}
        keyExtractor={(hire) => hire.hire_id}
        onRowClick={(hire) => navigate(getNavigatePath(hire))}
        renderMobileCard={(hire) => (
          <div className="space-y-3 py-4">
            <div className="flex items-center justify-between">
              <strong>{hire.full_name}</strong>
              {menu(hire)}
            </div>
            <p className="body-sm">
              {labelFor(metadata.categories, hire.category ?? "")} ·{" "}
              {country(hire)}
            </p>
            <p className="body-sm">Start Date: {date(hire)}</p>
            <p className={statusColor(hire.status)}>
              {labelFor(metadata.statuses, hire.status)}
            </p>
            <div>{action(hire)}</div>
            <button
              type="button"
              className="w-full rounded border border-(--color-secondary) py-2"
              onClick={(event) => {
                event.stopPropagation();
                navigate(getNavigatePath(hire));
              }}
            >
              View Progress
            </button>
          </div>
        )}
      />
      {popup && createPortal(popup, document.body)}
      {cancelling && (
        <CancelHireDialog
          hire={cancelling}
          businessId={businessId}
          onClose={() => setCancelling(null)}
          onCancelled={() => {
            setCancelling(null);
            showSuccess("Hire cancelled.");
            onActionComplete?.();
          }}
        />
      )}
    </>
  );
};
