import { getOnboardingDetailsPath } from "@/utils/lib/hiring-navigation";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Country } from "country-state-city";
import { ResponsiveList } from "@/components/shared/responsive-list";
import type { Column } from "@/components/shared/table";
import { DotsIcon } from "@/components/shared/icons";
import { hiringService } from "@/api/services/hiring.service";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { getPendingHireFormPath } from "@/utils/lib/hiring-navigation";
import type { Hire } from "@/utils/lib/types/hiring.types";
import { format, parseISO } from "date-fns";

// Phase 1 of the hires API tracks no per-step onboarding progress, so this is
// the most granular status we can honestly derive from the raw fields
// (status, invited_at, invitation_expires_at, onboarding_completed).
type OnboardingStatus = "Draft" | "Pending Invite" | "Invited" | "Onboarded";

const STATUS_COLOR: Record<OnboardingStatus, string> = {
  Draft: "text-[#8B83A4]",
  "Pending Invite": "text-[#DA6D1F]",
  Invited: "text-[#3C329D]",
  Onboarded: "text-[#1F9254]",
};

const getOnboardingStatus = (hire: Hire): OnboardingStatus => {
  if (hire.status === "draft") return "Draft";
  if (hire.onboarding_completed) return "Onboarded";
  if (!hire.invited_at) return "Pending Invite";
  return "Invited";
};

interface RequiredAction {
  label: string;
  actionable: boolean;
}

const isInvitationExpired = (hire: Hire) =>
  !!hire.invitation_expires_at &&
  new Date(hire.invitation_expires_at) < new Date();

const getRequiredAction = (hire: Hire): RequiredAction => {
  if (hire.required_action === "awaiting_quote")
    return { label: "Awaiting Quote", actionable: false };
  if (hire.required_action === "sign_addendum")
    return { label: "Review and Sign", actionable: true };
  if (
    hire.status === "submitted" &&
    hire.worker_type === "contractor" &&
    hire.agreement?.type === "rolla_standard" &&
    !hire.agreement.client_signature
  )
    return { label: "Review and Sign", actionable: true };
  if (hire.status === "draft") {
    return { label: "Finish and Invite", actionable: true };
  }
  if (hire.onboarding_completed) {
    return hire.category === "contractor"
      ? { label: "Activate Contract", actionable: true }
      : { label: "No action required", actionable: false };
  }
  if (!hire.invited_at) {
    return { label: "Send Invite", actionable: true };
  }
  // Phase 1 exposes no resend endpoint — once invited_at/invitation_queued_at
  // is set, sendInvitation always 409s, expired or not (business-hires-api.md).
  if (isInvitationExpired(hire)) {
    return { label: "Invitation expired", actionable: false };
  }
  return { label: "No action required", actionable: false };
};

// A draft has no real onboarding progress to view, so every click for one
// goes back into the create wizard (pre-filled) instead of OnboardingDetails.
const getNavigatePath = (hire: Hire) =>
  getPendingHireFormPath(hire) ?? getOnboardingDetailsPath(hire.hire_id);

const getCategoryLabel = (item: Hire) => {
  if (item.category === "contractor") return "Contractor";
  if (item.category === "global_employee") return "Global Employee";
  if (item.category === "direct_employee") return "Direct Employee";
  return "Incomplete";
};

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
  const { showSuccess, showError } = useToast();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [sendingInviteId, setSendingInviteId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSendInvitation = async (hire: Hire) => {
    setSendingInviteId(hire.hire_id);
    try {
      await hiringService.sendInvitation(hire.hire_id, businessId);
      showSuccess(`Invitation sent to ${hire.full_name}.`);
      onActionComplete?.();
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setSendingInviteId(null);
      setOpenMenuId(null);
    }
  };

  const getCountryName = (item: Hire) =>
    Country.getCountryByCode(item.country ?? "")?.name ?? item.country;

  const getStartDate = (item: Hire) =>
    item.start_date ? format(parseISO(item.start_date), "dd/MM/yyyy") : "—";

  const columns: Column<Hire>[] = [
    { header: "Name", accessor: "full_name" },
    { header: "Employment Type", render: getCategoryLabel },
    {
      header: "Country",
      render: (item) => (
        <span className="flex items-center justify-center gap-1.5">
          {getCountryName(item)}
        </span>
      ),
    },
    {
      header: "Start Date",
      render: getStartDate,
    },
    {
      header: "Status",
      render: (item) => {
        const status = getOnboardingStatus(item);
        return (
          <span className={`font-medium ${STATUS_COLOR[status]}`}>
            {status}
          </span>
        );
      },
    },
    {
      header: "Required Action",
      render: (item) => {
        const action = getRequiredAction(item);
        if (!action.actionable) {
          return <span className="text-[#8B83A4]">{action.label}</span>;
        }
        const isSending = sendingInviteId === item.hire_id;
        return (
          <button
            disabled={isSending}
            onClick={(e) => {
              e.stopPropagation();
              if (action.label === "Send Invite") {
                void handleSendInvitation(item);
              } else {
                navigate(getNavigatePath(item));
              }
            }}
            className="text-[#3C329D] font-medium hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? "Sending..." : action.label}
          </button>
        );
      },
    },
    {
      header: "",
      render: (item) => {
        const action = getRequiredAction(item);
        return (
          <div
            className="relative"
            ref={openMenuId === item.hire_id ? menuRef : null}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuId((prev) =>
                  prev === item.hire_id ? null : item.hire_id,
                );
              }}
              className="text-gray-400 hover:text-[#3C329D] transition-colors p-2"
            >
              <DotsIcon />
            </button>
            {openMenuId === item.hire_id && (
              <div className="p-2 w-[182px] absolute right-0 top-[calc(100%+2px)] z-50 bg-white border border-gray-200 rounded-lg shadow-lg ">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuId(null);
                    navigate(getNavigatePath(item));
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-[#363146] hover:bg-gray-50 transition-colors"
                >
                  {item.status === "draft" ? "Continue Draft" : "View Progress"}
                </button>
                {action.actionable && item.status !== "draft" && (
                  <button
                    disabled={sendingInviteId === item.hire_id}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (action.label === "Send Invite") {
                        void handleSendInvitation(item);
                      } else {
                        setOpenMenuId(null);
                        navigate(getNavigatePath(item));
                      }
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-[#3C329D] hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    {action.label}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div className="space-y-3 mt-8">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 rounded bg-[#F3F4F6] animate-pulse" />
        ))}
      </div>
    );
  }

  if (hires.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center mt-8">
        <p className="text-[#514A68] font-medium text-base mb-1">
          {isFiltered ? "No results found" : "No hires yet"}
        </p>
        <p className="text-[#8B83A4] text-sm">
          {isFiltered
            ? "Try adjusting your search or filters"
            : "Add your first hire to get started"}
        </p>
      </div>
    );
  }

  return (
    <ResponsiveList
      data={hires}
      columns={columns}
      keyExtractor={(item) => item.hire_id}
      onRowClick={(item) => navigate(getNavigatePath(item))}
      renderMobileCard={(item) => {
        const status = getOnboardingStatus(item);
        const action = getRequiredAction(item);
        return (
          <div className="py-4 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#8B83A4]">Name</span>
              <span className="text-sm font-semibold text-[#363146]">
                {item.full_name}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#8B83A4]">Employment Type</span>
              <span className="text-sm text-[#363146]">
                {getCategoryLabel(item)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#8B83A4]">Country</span>
              <span className="text-sm text-[#363146]">
                {getCountryName(item)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#8B83A4]">Start Date</span>
              <span className="text-sm text-[#363146]">
                {getStartDate(item)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#8B83A4]">Status</span>
              <span className={`text-sm font-medium ${STATUS_COLOR[status]}`}>
                {status}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-[#8B83A4]">Required Action</span>
              <span
                className={`text-sm font-medium ${
                  action.actionable ? "text-[#3C329D]" : "text-[#8B83A4]"
                }`}
              >
                {action.label}
              </span>
            </div>
            <button
              onClick={() => navigate(getNavigatePath(item))}
              className="w-full mt-1 py-2 border border-gray-200 rounded-lg text-sm text-[#363146] hover:bg-gray-50 transition-colors"
            >
              {item.status === "draft" ? "Continue Draft" : "View Progress"}
            </button>
          </div>
        );
      }}
    />
  );
};
