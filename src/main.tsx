import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { loadConfig } from "./utils/lib/config.ts";

import { WrapperMain } from "./utils/main-wrapper.tsx";

loadConfig().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <WrapperMain>
        <App />
      </WrapperMain>
    </StrictMode>,
  );
});
