import type { NextConfig } from "next";

// Local merged setup: the Express/SQLite backend (API + admin) runs separately
// and AUREV_BACKEND points to it. On Vercel the variable is absent, so the
// frontend uses its bundled catalogue and built-in order receipt route.
const BACKEND = process.env.AUREV_BACKEND;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    if (!BACKEND) return [];
    return [{ source: "/api/:path*", destination: `${BACKEND}/api/:path*` }];
  },
};

export default nextConfig;
