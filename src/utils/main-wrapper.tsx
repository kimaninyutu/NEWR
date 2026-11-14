import { PersistGate } from "redux-persist/integration/react";
import { Provider } from "react-redux";
import type { ReactNode } from "react";
import { persistor, store } from "./lib/store/store";
import { ToastProvider } from "./context/ToastContext";
import { ModalProvider } from "./context/ModalContext";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { getConfig } from "./lib/config";
import SessionActivityManager from "@/components/common/session-activity-manager";

export function WrapperMain({ children }: { children: ReactNode }) {
  const { googleClientId } = getConfig();

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ToastProvider>
        <Provider store={store}>
          <PersistGate persistor={persistor} loading={null}>
            <ModalProvider>
              <SessionActivityManager />
              {children}
            </ModalProvider>
          </PersistGate>
        </Provider>
      </ToastProvider>
    </GoogleOAuthProvider>
  );
}
