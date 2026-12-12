/// <reference types="vitest/config" />
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";

/** Mirrors the /assets caching rule in public/_headers so `vite preview` behaves like production. */
function immutableAssetsInPreview(): Plugin {
  return {
    name: "immutable-assets-in-preview",
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith("/assets/")) {
          // The static file handler keeps a Cache-Control header that is already set.
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    immutableAssetsInPreview(),
    VitePWA({
      registerType: "autoUpdate",
      // Same name as the old Create React App worker, so installed copies update in place.
      filename: "service-worker.js",
      injectRegister: false,
      // public/manifest.json is served as is.
      manifest: false,
      workbox: {
        // The app shell is precached; card art and audio are cached as they are first used.
        globPatterns: ["**/*.{js,css,html,png,json,txt}"],
        navigateFallback: "/index.html",
        runtimeCaching: [
          {
            // Fingerprinted by Vite, so a cached copy never goes stale.
            urlPattern: ({ url }) => /^\/assets\/.+\.(webp|mp3)$/.test(url.pathname),
            handler: "CacheFirst",
            options: {
              cacheName: "deck-assets",
              expiration: { maxEntries: 200 },
              // Audio is requested with Range headers; serve those from the cached file.
              rangeRequests: true,
            },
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
