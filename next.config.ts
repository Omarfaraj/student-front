import type { NextConfig } from "next";

const backendUrl = (
  process.env.BACKEND_API_URL || "https://student-waaa-production.up.railway.app"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  typedRoutes: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
