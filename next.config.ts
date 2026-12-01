import type { NextConfig } from "next";
import os from "node:os";

function getAllowedDevOrigins(): string[] {
  const origins = new Set<string>(["127.0.0.1"]);

  const host = os.hostname();
  if (host) origins.add(host);

  for (const addrs of Object.values(os.networkInterfaces())) {
    for (const addr of addrs ?? []) {
      if (addr.family === "IPv4" && addr.address) {
        origins.add(addr.address);
      }
    }
  }

  for (const envOrigin of (process.env.ALLOWED_DEV_ORIGINS ?? "").split(",")) {
    const trimmed = envOrigin.trim();
    if (trimmed) origins.add(trimmed);
  }

  return Array.from(origins);
}

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  agentRules: false,
  allowedDevOrigins:
    process.env.NODE_ENV === "development" ? getAllowedDevOrigins() : undefined,
  async redirects() {
    return [
      {
        source: "/home",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

export default nextConfig;
