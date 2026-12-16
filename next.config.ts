import type { NextConfig } from "next";

// MyCadet lit la session de chaque candidat à chaque requête :
// les pages sont rendues à la demande, sans « Cache Components ».
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Une page déjà vue reste affichée instantanément pendant 30 s quand on y revient (les actions la rafraîchissent).
  experimental: { staleTimes: { dynamic: 30 }, serverActions: { bodySizeLimit: "5mb" } },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
