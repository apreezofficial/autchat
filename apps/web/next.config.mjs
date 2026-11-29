/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    // The API origin comes from the environment. There is no built-in production address, so a
    // production build never silently talks to a tunnel or someone's laptop.
    const configured = process.env.AUTCHAT_API_UPSTREAM?.trim();
    if (!configured && process.env.VERCEL_ENV === 'production') {
      throw new Error(
        'AUTCHAT_API_UPSTREAM is not set. Set it to your API origin (for example https://api.example.com) in the Vercel Production environment.'
      );
    }
    const upstream = new URL(configured || 'http://localhost:4000');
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
