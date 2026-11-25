import type { TwoFaMethod } from "./two-fa.types";

export interface UserAccount {
  user_id: string;
  full_name: string;
  email: string;
  status: string;
  email_verified_at: string | null;
  last_login_at: string | null;
  created_at: string;
  two_fa_enabled: boolean;
  two_fa_method: TwoFaMethod | null;
}

export interface LoginSuccessData {
  is_verified: boolean;
  token: string;
  refresh_token?: string;
  refresh_token_expires_at?: string;
  idle_timeout_seconds?: number;
  account: UserAccount;
  two_fa_required?: undefined;
}

// Returned instead of a token when the login belongs to a login with 2FA
export interface LoginTwoFaRequiredData {
  two_fa_required: true;
  two_fa_method: TwoFaMethod;
  challenge_token: string;
}

export type LoginResponseData = LoginSuccessData | LoginTwoFaRequiredData;

export interface LoginResponse {
  status: "success" | "error";
  message: string;
  data: LoginResponseData;
}
