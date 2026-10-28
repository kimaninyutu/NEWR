import { format } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
export const getInviteBlockedReason = (hire: Hire): string | null => {
  if (hire.status === "draft") {
    return "Finish and submit this hire before sending an invitation.";
  }
  if (hire.employment_entity === "rolla")
    return "Review and sign Rolla’s service addendum to send the invitation.";
  if (
    hire.agreement?.type === "rolla_standard" &&
    !hire.agreement.client_signature
  )
    return "Sign the standard agreement before sending the invitation.";
  if (hire.onboarding_completed) {
    return "This hire has already completed onboarding.";
  }
  if (hire.invitation_queued_at) {
    return hire.invited_at
      ? `Invitation already sent on ${format(new Date(hire.invited_at), "dd/MM/yyyy")}.`
      : "Invitation already sent.";
  }
  return null;
};
