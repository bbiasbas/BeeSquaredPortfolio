import type { NextConfig } from "next";
import { COVER_IMAGE_HOSTS } from "./src/lib/substack";

const r2Base = process.env.NEXT_PUBLIC_R2_BASE_URL;
const r2Hosts = r2Base ? [new URL(r2Base).hostname] : [];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [...COVER_IMAGE_HOSTS, ...r2Hosts].map((hostname) => ({ protocol: "https" as const, hostname })),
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
