import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  poweredByHeader: false,

  // Dev'de 127.0.0.1 üzerinden gelen isteklerde (ör. Playwright baseURL) HMR/dev
  // kaynaklarının cross-origin diye bloklanmasını önler.
  allowedDevOrigins: ["127.0.0.1", "localhost"],

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.umutcingisiz.com" }],
        destination: "https://umutcingisiz.com/:path*",
        permanent: true,
      },
    ];
  },

  images: {
    qualities: [60, 75],
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  org: "umutcingisiz",
  project: "javascript-nextjs",
  silent: !process.env.CI,
  // Readable stack traces when SENTRY_AUTH_TOKEN is set on Vercel/CI
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  // Avoid ad-blockers blocking browser error reports
  tunnelRoute: "/monitoring",
});
