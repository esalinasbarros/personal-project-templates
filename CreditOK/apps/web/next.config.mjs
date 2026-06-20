/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The shared shadcn library ships TS/TSX source; let Next compile it.
  transpilePackages: ['@creditok/ui'],
};

export default nextConfig;
