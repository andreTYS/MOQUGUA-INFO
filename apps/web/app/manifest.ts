import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'moquegua.info',
    short_name: 'Moquegua',
    description: 'Directorio, turismo y cultura de Moquegua',
    start_url: '/',
    display: 'standalone',
    background_color: '#fcfaf6',
    theme_color: '#35101d',
    icons: [192, 512].map((n) => ({ src: `/iconos/${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' as const })),
  };
}
