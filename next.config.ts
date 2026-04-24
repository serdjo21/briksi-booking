import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "@prisma/client"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "tpqdkowcssrtgnwcharg.supabase.co",
      },
    ],
  },
};

export default nextConfig;