import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  allowedDevOrigins: ["100.64.46.21"],
  experimental: {
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
