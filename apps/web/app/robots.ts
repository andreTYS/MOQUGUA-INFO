import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

// Solo el dominio oficial se indexa: los sitios de prueba quedan fuera de Google.
export default function robots(): MetadataRoute.Robots {
  const base = process.env.SITE_URL ?? '';
  if (base !== 'https://moquegua.info') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${base}/sitemap.xml` };
}
