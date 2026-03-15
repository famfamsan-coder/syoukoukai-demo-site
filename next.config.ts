import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Leafletのサーバーサイドレンダリングを回避
  // transpilePackages: ["leaflet", "react-leaflet"],
};

export default nextConfig;
