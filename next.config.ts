import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // LAN/phone testing: Next blocks /_next HMR + RSC debug on non-localhost hosts
  // unless listed here — without it MapLibre never finishes hydrating (stuck loader dots).
  allowedDevOrigins: ["192.168.*.*"],
  async redirects() {
    // The French guide moved to a French address (ADR 0038); 301 so search engines carry its ranking over.
    return [{ source: "/fr/run-every-street", destination: "/fr/courir-toutes-les-rues", statusCode: 301 }];
  },
};

export default nextConfig;
