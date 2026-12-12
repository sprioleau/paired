/// <reference types="vitest/config" />
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // Same name as the old Create React App worker, so installed copies update in place.
      filename: "service-worker.js",
      injectRegister: false,
      // public/manifest.json is served as is.
      manifest: false,
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,json,txt}"],
        globIgnores: ["images/**"],
        navigateFallback: "/index.html",
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/images/"),
            handler: "StaleWhileRevalidate",
            options: { cacheName: "images", expiration: { maxEntries: 100 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/audio/"),
            handler: "StaleWhileRevalidate",
            options: { cacheName: "audio", expiration: { maxEntries: 5 } },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    outDir: "build",
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
  },
});
