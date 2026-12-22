import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Images are served by approved HTTPS media hosts.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  // Keep Node-only packages out of the OpenNext/Cloudflare bundle where possible.
  serverExternalPackages: ["nodemailer"],
  // Monorepo: Coolify may clone repo root while building nextjs-frontend/.
  outputFileTracingRoot: path.join(configDir, ".."),
};

export default nextConfig;
