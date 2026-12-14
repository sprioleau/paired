import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vitest/config";

/** Next.js imports images as { src, width, height }; tests get the same shape. */
function nextStaticImages(): Plugin {
  return {
    name: "next-static-images",
    enforce: "pre",
    load(id) {
      const file = id.split("?")[0];
      if (!/\.(webp|png|jpe?g|gif)$/.test(file)) return null;
      const src = `/_next/static/media/${file.split("/").pop()}`;
      return `export default ${JSON.stringify({ src, width: 200, height: 200 })};`;
    },
  };
}

export default defineConfig({
  plugins: [nextStaticImages(), react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    restoreMocks: true,
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
  },
});
