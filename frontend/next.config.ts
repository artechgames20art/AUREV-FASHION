import type { NextConfig } from "next";

// The Express/SQLite backend (API + admin) runs on a separate port.
// Next.js proxies /api/* requests to it so the frontend stays decoupled.
// Images are served by Next.js from ./public directly.
const BACKEND = process.env.AUREV_BACKEND || "http://127.0.0.1:3001";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND}/api/:path*` }];
  },
};

export default nextConfig;
