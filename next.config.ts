import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/aou-planner",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
