export type TwoFaMethod = "app" | "email";

export interface TwoFaSetupData {
  two_fa_enabled: boolean;
  two_fa_method: TwoFaMethod;
  setup_challenge_token: string;
  secret?: string;
  otpauth_url?: string;
}

export interface TwoFaConfirmData {
  two_fa_enabled: boolean;
  two_fa_method: TwoFaMethod;
  backup_codes: string[];
}

export interface TwoFaDisableData {
  two_fa_enabled: boolean;
  two_fa_method: null;
}

export interface StepUpChallengeData {
  step_up_challenge_token: string;
}

export interface BackupCodesRegenerateData {
  backup_codes: string[];
}

export interface BackupCodesRevokeData {
  revoked_count: number;
}

export interface TwoFaSetupPayload {
  method: TwoFaMethod;
  current_2fa_code?: string;
  current_2fa_challenge_token?: string;
}

export interface TwoFaSetupConfirmPayload {
  code: string;
  setup_challenge_token: string;
}

export interface TwoFaCurrentFactorPayload {
  current_2fa_code: string;
  current_2fa_challenge_token?: string;
}
