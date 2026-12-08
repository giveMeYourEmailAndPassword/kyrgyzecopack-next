import type { NextConfig } from 'next';

export default {
  turbopack: { root: __dirname },
  images: { unoptimized: true },
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
} satisfies NextConfig;
