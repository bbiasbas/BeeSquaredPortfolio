import type { NextConfig } from "next";
import { COVER_IMAGE_HOSTS } from "./src/lib/substack";

const nextConfig: NextConfig = {
  images: { remotePatterns: COVER_IMAGE_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname })) },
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
