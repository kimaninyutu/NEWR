import { useState } from "react";
import { apiError } from "@/api/hooks/api-error";
import { useGuardedMutation } from "@/api/hooks/use-guarded-mutation";
import { payrollService } from "@/api/services/payroll.service";
import type {
  CreateScheduleRequest,
  PayrollScheduleRef,
  PayrollSettingsUpdate,
} from "@/utils/lib/types/payroll.types";

/**
 * The wizard's writes. Each step saves its part of the settings on Continue
 * (safe to repeat). Finishing completes setup, then creates the first
 * schedule and adds the chosen team to it.
 */
export function useSetupActions(businessId: string) {
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const finishing = useGuardedMutation();

  const save = async (update: PayrollSettingsUpdate, onSaved: () => void) => {
    if (saving) return;
    setSaving(true);
    setSaveError("");
    try {
      await payrollService.put("settings", update, businessId);
      onSaved();
    } catch (failure) {
      setSaveError(apiError(failure));
    } finally {
      setSaving(false);
    }
  };

  /**
   * Calls `onFinished` once setup is complete. Setup stays complete even if
   * the schedule cannot be created; `onFinished` then gets the reason, so the
   * business can finish it from Pay Runs.
   */
  const finish = (
    schedule: CreateScheduleRequest,
    hireIds: string[],
    onFinished: (scheduleError?: string) => void,
  ) =>
    finishing.run(async () => {
      await payrollService.post("settings/complete", {}, businessId);
      try {
        const created = await payrollService.post<{ schedule: PayrollScheduleRef }>(
          "schedules",
          schedule,
          businessId,
        );
        const scheduleId = encodeURIComponent(created.data.data.schedule.schedule_id);
        await payrollService.post(
          `schedules/${scheduleId}/employees`,
          { hire_ids: hireIds },
          businessId,
        );
        return undefined;
      } catch (failure) {
        return apiError(failure);
      }
    }, onFinished);

  return {
    busy: saving || finishing.busy,
    saveError,
    finishError: finishing.error,
    clearSaveError: () => setSaveError(""),
    save,
    finish,
  };
}
