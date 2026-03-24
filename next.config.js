/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pttkjvtnyjarmlkycxka.supabase.co",
      },
    ],
  },
};

module.exports = nextConfig;
