import type { NextConfig } from "next";

// Local merged setup: the Express/SQLite backend (API + admin) runs separately
// and AUREV_BACKEND points to it. On Vercel the variable is absent, so the
// frontend uses its bundled catalogue and built-in order receipt route.
const BACKEND = process.env.AUREV_BACKEND;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    if (!BACKEND) return [];
    return [
      { source: "/api/:path*", destination: `${BACKEND}/api/:path*` },
      // The small Admin side-button on the storefront posts to /admin/login.
      // Proxy the protected EJS admin and its assets to the Express backend.
      { source: "/admin", destination: `${BACKEND}/admin` },
      { source: "/admin/:path*", destination: `${BACKEND}/admin/:path*` },
      { source: "/css/:path*", destination: `${BACKEND}/css/:path*` },
      { source: "/js/:path*", destination: `${BACKEND}/js/:path*` },
      { source: "/uploads/:path*", destination: `${BACKEND}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
