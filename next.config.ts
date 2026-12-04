import type { NextConfig } from "next";

/**
 * Round 1 = frontend prototype only.
 * `output: "export"` builds a fully static site (HTML/CSS/JS in /out) with no
 * Node server, no API routes and no server actions. Cache Components and
 * Partial Prefetching are not supported with static export, so they stay off.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
