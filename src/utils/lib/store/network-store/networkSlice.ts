import { createSlice } from "@reduxjs/toolkit";

export interface NetworkState {
  // A page load couldn't reach the backend; the dashboard shows No Connection.
  isOffline: boolean;
  // Bumped when the connection returns; loads held while it was down are
  // replayed.
  retryKey: number;
  // Bumped on every recovery or page change; a reachability check that
  // started under an older epoch is stale and ignored.
  epoch: number;
}

const initialState: NetworkState = {
  isOffline: false,
  retryKey: 0,
  epoch: 0,
};

const networkSlice = createSlice({
  name: "network",
  initialState,
  reducers: {
    connectionLost: (state) => {
      state.isOffline = true;
    },
    connectionRestored: (state) => {
      if (!state.isOffline) return;
      state.isOffline = false;
      state.retryKey += 1;
      state.epoch += 1;
    },
    // A new page starts fresh, without remounting it.
    resetConnection: (state) => {
      state.isOffline = false;
      state.epoch += 1;
    },
  },
});

export const { connectionLost, connectionRestored, resetConnection } =
  networkSlice.actions;
export default networkSlice.reducer;
