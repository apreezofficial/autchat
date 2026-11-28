/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hide the floating Next.js dev indicator (the round "N" button).
  devIndicators: false,
  // Let phones and laptops on the same hotspot or Wi-Fi load the dev server (scripts and hot reload).
  allowedDevOrigins: ['172.20.10.*', '192.168.*.*', '10.*.*.*'],
};
export default nextConfig;
