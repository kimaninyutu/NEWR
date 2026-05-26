import { PersistGate } from "redux-persist/integration/react";
import { Provider } from "react-redux";
import type { ReactNode } from "react";
import { persistStore } from "redux-persist";
import { store } from "./lib/store/store";
import { ToastProvider } from "./context/ToastContext";

const persistor = persistStore(store);

export function WrapperMain({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <Provider store={store}>
        <PersistGate persistor={persistor} loading={null}>
          {children}
        </PersistGate>
      </Provider>
    </ToastProvider>
  );
}
