/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Compile the shared workspace UI package (ships TS/TSX source).
  transpilePackages: ['@app/ui'],
};

export default nextConfig;
