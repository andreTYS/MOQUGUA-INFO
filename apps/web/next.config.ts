import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Enlaces antiguos del sistema de pedidos.
  redirects: async () => ['/solicitar', '/pedido/:token'].map((source) => ({ source, destination: '/mapa', permanent: false })),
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
