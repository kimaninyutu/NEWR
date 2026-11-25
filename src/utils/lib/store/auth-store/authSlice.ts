import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserAccount } from "../../types/user.types";
import type { TwoFaMethod } from "../../types/two-fa.types";

export interface AuthState {
  user: UserAccount | null;
  token: string | null;
  is_verified: boolean | null;
  // Set when a 401 logs the user out, so route guards send them to the
  // session-expired page instead of straight to login.
  sessionExpired?: boolean;
  refreshToken: string | null;
  idleTimeoutSeconds: number | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  is_verified: null,
  sessionExpired: false,
  refreshToken: null,
  idleTimeoutSeconds: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthUser: (
      state,
      action: PayloadAction<{
        user: UserAccount;
        token: string;
        is_verified: boolean;
        refresh_token?: string;
        idle_timeout_seconds?: number;
      }>,
    ) => {
      const { user, token, is_verified, refresh_token, idle_timeout_seconds } =
        action.payload;

      state.user = user;
      state.token = token;
      state.is_verified = is_verified;
      state.sessionExpired = false;
      state.refreshToken = refresh_token ?? null;
      state.idleTimeoutSeconds = idle_timeout_seconds ?? null;
    },
    setSessionTokens: (
      state,
      action: PayloadAction<{
        token: string;
        refreshToken: string;
        idleTimeoutSeconds: number;
      }>,
    ) => {
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.idleTimeoutSeconds = action.payload.idleTimeoutSeconds;
    },
    clearAuthUser: (state) => {
      Object.assign(state, initialState);
    },
    expireSession: (state) => {
      Object.assign(state, initialState, { sessionExpired: true });
    },
    setTwoFaState: (
      state,
      action: PayloadAction<{
        two_fa_enabled: boolean;
        two_fa_method: TwoFaMethod | null;
      }>,
    ) => {
      if (!state.user) return;
      state.user.two_fa_enabled = action.payload.two_fa_enabled;
      state.user.two_fa_method = action.payload.two_fa_method;
    },
  },
});

export const {
  setAuthUser,
  setSessionTokens,
  clearAuthUser,
  expireSession,
  setTwoFaState,
} = authSlice.actions;

export const selectAuthUser = (state: { auth: AuthState }) => state.auth.user;

export const selectAuthToken = (state: { auth: AuthState }) => state.auth.token;

export const selectIsVerified = (state: { auth: AuthState }) =>
  state.auth.is_verified;

export const selectIsLoggedIn = (state: { auth: AuthState }) =>
  !!state.auth.token;

export default authSlice.reducer;
