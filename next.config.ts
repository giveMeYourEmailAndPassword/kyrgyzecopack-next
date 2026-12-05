import type { NextConfig } from 'next';

export default {
  turbopack: { root: __dirname },
  images: { unoptimized: true },
  devIndicators: false,
} satisfies NextConfig;
