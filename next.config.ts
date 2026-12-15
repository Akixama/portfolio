import type { NextConfig } from "next";

/**
 * No static export: the numbers on this site are read from GitHub on the server and
 * revalidated every half hour, which needs a real runtime. Vercel gives that by default.
 */
const nextConfig: NextConfig = {
  // There is another lockfile further up this machine's home directory; say which root is ours.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
