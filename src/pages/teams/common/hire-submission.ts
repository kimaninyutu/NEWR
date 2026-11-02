import { hiringService } from "@/api/services/hiring.service";
import type {
  CreateHireRequest,
  HireDraftInput,
} from "@/utils/lib/types/hiring.types";

export async function saveHireDraft(
  businessId: string,
  hireId: string | null,
  payload: HireDraftInput,
) {
  if (hireId) {
    await hiringService.updateHire(hireId, payload, businessId);
    return hireId;
  }
  const response = await hiringService.saveDraft(payload, businessId);
  return response.data.data.hire.hire_id;
}

export async function submitHireAndInvite(
  businessId: string,
  hireId: string | null,
  payload: CreateHireRequest,
  onCreated: (id: string) => void,
) {
  const currentHire = await submitHire(businessId, hireId, payload, onCreated);
  await sendHireInvitation(currentHire.hire_id, businessId);
}

export async function sendHireInvitation(hireId: string, businessId: string) {
  try {
    await hiringService.sendInvitation(hireId, businessId);
  } catch (error) {
    // Recover a response lost after the server queued the invitation.
    try {
      const { data } = await hiringService.getHire(hireId, businessId);
      if (
        ["invited", "onboarding", "pending_review", "active"].includes(
          data.data.hire.status,
        )
      )
        return;
    } catch {
      /* Keep the original invitation error. */
    }
    throw error;
  }
}

export async function submitHire(
  businessId: string,
  hireId: string | null,
  payload: CreateHireRequest,
  onCreated: (id: string) => void,
) {
  let currentHireId = hireId;
  if (currentHireId) {
    const response = await hiringService.updateHire(
      currentHireId,
      { ...payload, status: "submitted" },
      businessId,
    );
    return response.data.data.hire;
  } else {
    const response = await hiringService.createHire(payload, businessId);
    currentHireId = response.data.data.hire.hire_id;
    // Retain the created hire before inviting, so a failed invitation can be retried without creating a duplicate.
    onCreated(currentHireId);
    return response.data.data.hire;
  }
}
