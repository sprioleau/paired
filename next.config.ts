import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    // Card art is drawn as CSS backgrounds from fingerprinted files; nothing goes through next/image.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        // Not fingerprinted, so not forever: 30 days, then the cached copy keeps
        // playing while the browser checks for a new one in the background.
        source: "/sounds/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=31536000",
          },
        ],
      },
      {
        // Always revalidated, so a new version of the worker ships straight away.
        source: "/service-worker.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
    ];
  },
};

export default nextConfig;
