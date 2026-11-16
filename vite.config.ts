/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), svgr()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    // *.spec.ts only: the *.test.mjs files run under `node --test`.
    include: ["src/**/*.spec.{ts,tsx}"],
    environment: "node",
  },
  server: {
    port: 4200,
    strictPort: true,
    open: true,
  },
});
