import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: "/u",
        destination: "/studio",
        permanent: false,
      },
      {
        source: "/u/:username/activities",
        destination: "/studio/activities",
        permanent: false,
      },
      {
        source: "/u/:username",
        destination: "/studio",
        permanent: false,
      },
      {
        source: "/admin",
        destination: "/studio/admin",
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: "/studio/admin/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
