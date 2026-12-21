/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep dev and production output apart so `next build` never breaks a running `next dev`.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  // Allow opening the dev server from other devices on the LAN (phone, other laptop).
  allowedDevOrigins: ["192.168.1.42", "192.168.1.83"],
};
export default nextConfig;
