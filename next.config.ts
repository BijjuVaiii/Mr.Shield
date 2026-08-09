import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "localhost:3000",
    "127.0.0.1:3000",
    "100.68.177.213:3000",
    "100.68.177.213",
    "100.68.176.1:3000",
    "100.68.176.1",
    "*.e2b.app",
  ]
};

export default nextConfig;
