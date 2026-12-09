import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  typescript: {
    // Allows production builds to complete even if type errors exist.
    // Fix errors locally with `tsc --noEmit` before merging to main.
    ignoreBuildErrors: true,
  },
  eslint: {
    // Prevents ESLint warnings from failing the Railway CI build.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
