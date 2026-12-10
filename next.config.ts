import type { NextConfig } from "next";

// Report-only until the globe, city pages and admin show no violation in the browser: MapLibre needs blob
// workers and remote tiles, Next inlines scripts, Strava serves the avatars.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://www.strava.com",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
  { key: "Content-Security-Policy-Report-Only", value: CONTENT_SECURITY_POLICY },
];

const nextConfig: NextConfig = {
  // LAN/phone testing: Next blocks /_next HMR + RSC debug on non-localhost hosts
  // unless listed here — without it MapLibre never finishes hydrating (stuck loader dots).
  allowedDevOrigins: ["192.168.*.*"],
  // City guides are read from disk at render time: ship them with the city page (ADR 0039).
  outputFileTracingIncludes: { "/fr/courir/[ville]": ["./content/city-guides/*.md"] },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    // The French guide moved to a French address (ADR 0038); 301 so search engines carry its ranking over.
    return [{ source: "/fr/run-every-street", destination: "/fr/courir-toutes-les-rues", statusCode: 301 }];
  },
};

export default nextConfig;
