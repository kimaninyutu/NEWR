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
  let currentHireId = hireId;
  if (currentHireId) {
    await hiringService.updateHire(
      currentHireId,
      { ...payload, status: "submitted" },
      businessId,
    );
  } else {
    const response = await hiringService.createHire(payload, businessId);
    currentHireId = response.data.data.hire.hire_id;
    // Retain the created hire before inviting, so a failed invitation can be retried without creating a duplicate.
    onCreated(currentHireId);
  }
  await hiringService.sendInvitation(currentHireId, businessId);
}
