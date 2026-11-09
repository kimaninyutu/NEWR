import type {
  Hire,
  HireImportInvitations,
} from "@/utils/lib/types/hiring.types";

const INVITED_STATUSES = ["invited", "onboarding", "pending_review", "active"];

export interface InvitationOutcome {
  invited: number;
  needsFinishing: number;
  failed: string[];
}

// Each invitations object covers the whole import, so these totals replace the
// previous ones. A retry reports earlier invites in skipped_invited, not sent.
// Commit can return null, so hire statuses are the fallback.
export function getInvitationOutcome(
  invitations: HireImportInvitations | null,
  hires: Hire[] = [],
): InvitationOutcome {
  if (invitations)
    return {
      invited: invitations.sent + invitations.skipped_invited,
      needsFinishing: invitations.skipped_draft,
      failed: invitations.failed,
    };
  return {
    invited: hires.filter((hire) => INVITED_STATUSES.includes(hire.status))
      .length,
    needsFinishing: hires.filter((hire) => hire.status === "draft").length,
    failed: [],
  };
}

export function getInvitationDialog({
  invited,
  needsFinishing,
  failed,
}: InvitationOutcome): "invited" | "uploaded" | undefined {
  if (failed.length) return "uploaded";
  if (invited) return "invited";
  return needsFinishing ? "uploaded" : undefined;
}
