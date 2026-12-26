import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "@prisma/client"],
  // Stare rute: linkovi iz već poslatih email-ova i pravne stranice (tekst je na briksi.rs)
  async redirects() {
    return [
      { source: "/profil/rezervacije", destination: "/termini", permanent: false },
      { source: "/profil/uslovi", destination: "https://www.briksi.rs/uslovi-koriscenja", permanent: false },
      { source: "/profil/privatnost", destination: "https://www.briksi.rs/politika-privatnosti", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "tpqdkowcssrtgnwcharg.supabase.co",
        pathname: "/storage/v1/object/**",
      },
    ],
  },
};

export default nextConfig;