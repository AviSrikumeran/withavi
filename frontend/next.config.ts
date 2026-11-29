import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pagesBasePath } from "./lib/base-path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const basePath = pagesBasePath(process.env.BASE_PATH);
process.env.NEXT_PUBLIC_BASE_PATH = basePath;

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  transpilePackages: ["@withavi/shared"],
  outputFileTracingRoot: root,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
