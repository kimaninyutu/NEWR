import { apiService } from "@/utils/lib/api";
import type {
  TwoFaSetupData,
  TwoFaConfirmData,
  TwoFaDisableData,
  StepUpChallengeData,
  BackupCodesRegenerateData,
  BackupCodesRevokeData,
  TwoFaSetupPayload,
  TwoFaSetupConfirmPayload,
  TwoFaCurrentFactorPayload,
} from "@/utils/lib/types/two-fa.types";

export interface TwoFaSetupResponse {
  status: "success" | "error";
  message: string;
  data: TwoFaSetupData;
}

export interface TwoFaConfirmResponse {
  status: "success" | "error";
  message: string;
  data: TwoFaConfirmData;
}

export interface TwoFaDisableResponse {
  status: "success" | "error";
  message: string;
  data: TwoFaDisableData;
}

export interface StepUpChallengeResponse {
  status: "success" | "error";
  message: string;
  data: StepUpChallengeData;
}

export interface BackupCodesRegenerateResponse {
  status: "success" | "error";
  message: string;
  data: BackupCodesRegenerateData;
}

export interface BackupCodesRevokeResponse {
  status: "success" | "error";
  message: string;
  data: BackupCodesRevokeData;
}

export const twoFaService = {
  // A bare { method } payload only starts a fresh setup (no code involved,
  // so a 401 there is a genuine expired session). Changing method also
  // routes through here with a current_2fa_code to re-verify — callers
  // treat a 401 on that as an expired/invalid code, not a dead session, so
  // it must skip the global redirect the same way confirmSetup does below.
  setup: (data: TwoFaSetupPayload) =>
    apiService.post<TwoFaSetupResponse>("/auth/2fa/setup", data, {
      skip401Redirect: !!data.current_2fa_code,
    }),

  confirmSetup: (data: TwoFaSetupConfirmPayload) =>
    apiService.post<TwoFaConfirmResponse>("/auth/2fa/setup/confirm", data, {
      skip401Redirect: true,
    }),

  startStepUp: () =>
    apiService.post<StepUpChallengeResponse>("/auth/2fa/step-up/start", {}),

  regenerateBackupCodes: (data: TwoFaCurrentFactorPayload) =>
    apiService.post<BackupCodesRegenerateResponse>(
      "/auth/2fa/backup-codes/regenerate",
      data,
      { skip401Redirect: true },
    ),

  revokeBackupCodes: (data: TwoFaCurrentFactorPayload) =>
    apiService.post<BackupCodesRevokeResponse>(
      "/auth/2fa/backup-codes/revoke",
      data,
      { skip401Redirect: true },
    ),

  disable: (data: TwoFaCurrentFactorPayload) =>
    apiService.post<TwoFaDisableResponse>("/auth/2fa/disable", data, {
      skip401Redirect: true,
    }),
};
