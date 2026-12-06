import type { NextConfig } from "next";

// The MVP is the same app served under /mvp by its own Vercel project (NEXT_PUBLIC_BASE_PATH=/mvp);
// the demo project forwards /mvp there (MVP_ORIGIN). Without these variables nothing changes.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;
const mvpOrigin = process.env.MVP_ORIGIN?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  basePath,
  async rewrites() {
    if (!mvpOrigin) return [];
    // before the demo's own routes, so every request under /mvp (pages, RSC, assets) goes to the MVP
    return {
      beforeFiles: [
        { source: "/mvp", destination: `${mvpOrigin}/mvp` },
        { source: "/mvp/:path*", destination: `${mvpOrigin}/mvp/:path*` },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  cacheComponents: true,
  partialPrefetching: true,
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
