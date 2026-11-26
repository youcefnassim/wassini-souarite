import crypto from "crypto";
import type { NextConfig } from "next";

// Generate one consistent server-side fallback signing key per build so that
// isolated serverless functions (login API, proxy.ts, /admin SSR) share the
// same key on Vercel even before JWT_SECRET or Redis/KV is configured.
const buildFallbackJwtSecret =
  process.env.JWT_SECRET?.trim() ||
  process.env.INTERNAL_BUILD_JWT_SECRET?.trim() ||
  crypto.randomBytes(48).toString("hex");

process.env.INTERNAL_BUILD_JWT_SECRET = buildFallbackJwtSecret;

const nextConfig: NextConfig = {
  compress: true,
  env: {
    INTERNAL_BUILD_JWT_SECRET: buildFallbackJwtSecret,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
    ],
  },
};

export default nextConfig;
