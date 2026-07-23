import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // @wei/contracts and @wei/ui are workspace packages consumed as source-built dist output
  // (see their own package.json `main`/`types`) — no transpilePackages needed since they ship
  // compiled JS, not raw TS, unlike a typical monorepo package that skips its own build step.
};

export default nextConfig;
