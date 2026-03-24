import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve the entire app under /unlisted so it doesn't conflict
  // with other apps running on the same localhost and port.
  // All internal Next.js <Link> and router.push() calls work normally
  // because Next.js automatically prepends the basePath.
  basePath: "/unlisted",
  assetPrefix: "/unlisted",
};

export default nextConfig;
