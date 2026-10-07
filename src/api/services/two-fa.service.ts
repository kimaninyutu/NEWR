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
  setup: (data: TwoFaSetupPayload) =>
    apiService.post<TwoFaSetupResponse>("/auth/2fa/setup", data),

  confirmSetup: (data: TwoFaSetupConfirmPayload) =>
    apiService.post<TwoFaConfirmResponse>("/auth/2fa/setup/confirm", data),

  startStepUp: () =>
    apiService.post<StepUpChallengeResponse>("/auth/2fa/step-up/start", {}),

  regenerateBackupCodes: (data: TwoFaCurrentFactorPayload) =>
    apiService.post<BackupCodesRegenerateResponse>(
      "/auth/2fa/backup-codes/regenerate",
      data,
    ),

  revokeBackupCodes: (data: TwoFaCurrentFactorPayload) =>
    apiService.post<BackupCodesRevokeResponse>(
      "/auth/2fa/backup-codes/revoke",
      data,
    ),

  disable: (data: TwoFaCurrentFactorPayload) =>
    apiService.post<TwoFaDisableResponse>("/auth/2fa/disable", data),
};
