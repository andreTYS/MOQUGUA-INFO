import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Las fotos pasan por una acción del servidor (llegan ya reducidas).
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
