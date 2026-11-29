/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const defaultUpstream =
      process.env.VERCEL_ENV === 'production'
        ? 'https://clean-volume.outray.app'
        : 'http://localhost:4000';
    const upstream = new URL(process.env.AUTCHAT_API_UPSTREAM || defaultUpstream);
    if (
      !['http:', 'https:'].includes(upstream.protocol) ||
      upstream.username ||
      upstream.password ||
      upstream.pathname !== '/' ||
      upstream.search ||
      upstream.hash
    ) {
      throw new Error('AUTCHAT_API_UPSTREAM must be an HTTP(S) API origin');
    }
    return [{ source: '/v1/api/:path*', destination: `${upstream.origin}/v1/:path*` }];
  },
  reactStrictMode: true,
  // Hide the floating Next.js dev indicator (the round "N" button).
  devIndicators: false,
  // Let phones and laptops on the same hotspot or Wi-Fi load the dev server (scripts and hot reload).
  allowedDevOrigins: ['172.20.10.*', '192.168.*.*', '10.*.*.*'],
};
export default nextConfig;
