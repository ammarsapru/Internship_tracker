import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse ships a worker file it resolves relative to its own package
  // directory at runtime; bundling it breaks that lookup, so keep it (and
  // mammoth, for consistency) external and required directly from
  // node_modules instead.
  serverExternalPackages: ["pdf-parse", "mammoth"],
};

export default nextConfig;
