import type { NextConfig } from 'next';

export default {
  output: 'export',
  turbopack: { root: __dirname },
  images: { unoptimized: true },
  devIndicators: false,
} satisfies NextConfig;
