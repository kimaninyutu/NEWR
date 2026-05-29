export interface UserAccount {
  user_id: string;
  full_name: string;
  email: string;
  status: string;
  email_verified_at: string | null;
  last_login_at: string | null;
  created_at: string;
}

export interface LoginResponseData {
  is_verified: boolean;
  token: string;
  account: UserAccount;
}

export interface LoginResponse {
  status: "success" | "error";
  message: string;
  data: LoginResponseData;
}
