// @ts-expect-error This module is a workaround for Prisma client issues in Next.js monorepos
import { PrismaPlugin } from "@prisma/nextjs-monorepo-workaround-plugin"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  /** Fix prisma client issue when deploying to Vercel */
  webpack: (config, { isServer }) => {
    if (isServer) config.plugins = [...config.plugins, new PrismaPlugin()]
    return config
  },
  experimental: {
    optimizePackageImports: ["@chakra-ui/react"],
  },
}

export default nextConfig
