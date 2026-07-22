import { PersistGate } from "redux-persist/integration/react";
import { Provider } from "react-redux";
import type { ReactNode } from "react";
import { persistStore } from "redux-persist";
import { store } from "./lib/store/store";
import { ToastProvider } from "./context/ToastContext";
import { ModalProvider } from "./context/ModalContext";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { getConfig } from "./lib/config";

const persistor = persistStore(store);

export function WrapperMain({ children }: { children: ReactNode }) {
  const { googleClientId } = getConfig();

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ToastProvider>
        <ModalProvider>
          <Provider store={store}>
            <PersistGate persistor={persistor} loading={null}>
              {children}
            </PersistGate>
          </Provider>
        </ModalProvider>
      </ToastProvider>
    </GoogleOAuthProvider>
  );
}
