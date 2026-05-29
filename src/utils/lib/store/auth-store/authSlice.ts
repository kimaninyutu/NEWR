import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserAccount } from "../../types/user.types";

export interface AuthState {
  user: UserAccount | null;
  token: string | null;
  is_verified: boolean | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  is_verified: null,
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
      }>,
    ) => {
      const { user, token, is_verified } = action.payload;

      state.user = user;
      state.token = token;
      state.is_verified = is_verified;
    },
    clearAuthUser: (state) => {
      Object.assign(state, initialState);
    },
  },
});

export const { setAuthUser, clearAuthUser } = authSlice.actions;

export const selectAuthUser = (state: { auth: AuthState }) => state.auth.user;

export const selectAuthToken = (state: { auth: AuthState }) => state.auth.token;

export const selectIsVerified = (state: { auth: AuthState }) =>
  state.auth.is_verified;

export const selectIsLoggedIn = (state: { auth: AuthState }) =>
  !!state.auth.token;

export default authSlice.reducer;
