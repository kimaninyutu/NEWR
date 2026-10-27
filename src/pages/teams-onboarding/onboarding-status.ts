import { format } from "date-fns";
import type { Hire } from "@/utils/lib/types/hiring.types";
export const getInviteBlockedReason = (hire: Hire): string | null => {
  if (hire.status === "draft") {
    return "This hire is still a draft. Finishing and submitting a draft isn't supported yet.";
  }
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
