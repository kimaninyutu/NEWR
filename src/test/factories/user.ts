import type { UserAccount } from "@/utils/lib/types/user.types";
import type { AuthState } from "@/utils/lib/store/auth-store/authSlice";

export function makeUser(overrides: Partial<UserAccount> = {}): UserAccount {
  return {
    user_id: "test-user", full_name: "Example User", email: "user@example.test",
    status: "active", email_verified_at: "2026-01-01T00:00:00Z",
    last_login_at: null, created_at: "2026-01-01T00:00:00Z",
    two_fa_enabled: false, two_fa_method: null, ...overrides,
  };
}

export function makeAuthState(overrides: Partial<AuthState> = {}): AuthState {
  return {
    user: makeUser(), token: "test-token", is_verified: true,
    refreshToken: null, idleTimeoutSeconds: null, ...overrides,
  };
}
