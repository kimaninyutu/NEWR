import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react(), svgr()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    environmentOptions: { jsdom: { url: "https://api.rolla.test/" } },
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    env: {
      VITE_API_URL: "https://api.rolla.test",
      VITE_GOOGLE_CLIENT_ID: "test-client-id",
      VITE_REDUX_PERSIST_SECRET: "test-only-persistence-key",
      VITE_PARTNER_TERMS_MODE: "iframe",
    },
    projects: [
      {
        test: {
          name: "unit",
          include: ["src/**/*.unit.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup-unit.ts"],
        },
      },
      {
        test: {
          name: "integration",
          include: ["src/**/*.integration.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup-integration.ts"],
        },
      },
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/test/**", "src/**/*.d.ts", "src/main.tsx"],
    },
  },
});
