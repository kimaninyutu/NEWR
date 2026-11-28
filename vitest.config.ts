import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(viteConfig, defineConfig({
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
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/**/*.integration.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup-unit.ts"],
        },
      },
      {
        test: {
          name: "integration",
          include: ["src/**/*.integration.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup-integration.ts"],
          // Rendering whole pages and typing through forms can pass 5s on a loaded machine.
          testTimeout: 15_000,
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
}));
