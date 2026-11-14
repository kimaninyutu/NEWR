import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
// Custom storage adapter to avoid Vite CommonJS import issues
const storage = {
  getItem: (key: string) => {
    return Promise.resolve(localStorage.getItem(key));
  },
  setItem: (key: string, value: string) => {
    localStorage.setItem(key, value);
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  },
};

import authReducer from "./auth-store/authSlice";
import businessReducer from "./business-store/businessSlice";
import { encryptTransform } from "redux-persist-transform-encrypt";

const encryptor = encryptTransform({
  secretKey:
    import.meta.env.VITE_REDUX_PERSIST_SECRET || "rolla-auth-secret-key",
  onError: function (error) {
    console.error("Redux Persist Encryption Error:", error);
  },
});

const authPersistConfig = {
  key: "rollaAuth",
  version: 1,
  storage,
  transforms: [encryptor],
};

const businessPersistConfig = {
  key: "rollaBusiness",
  version: 1,
  storage,
  transforms: [encryptor],
  blacklist: ["kybData"],
};

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  business: persistReducer(businessPersistConfig, businessReducer),
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const getStoreState = () => store.getState();

export default store
