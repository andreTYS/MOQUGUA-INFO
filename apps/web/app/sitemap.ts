import type { MetadataRoute } from 'next';
import { TAXONOMIA_TERRITORIAL, CATEGORIAS_PRINCIPALES } from '@moqugua/shared';
import { pedir, todosLosNegocios, type Articulo } from '@/lib/datos';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? 'https://moquegua.info';
  const articulos = await pedir<Articulo[]>('/articulos', []);
  const negocios = await todosLosNegocios();
  return [
    '', '/directorio', '/articulos', '/emergencias', '/transporte', '/trivia', '/puntos', '/ofrecer', '/condiciones', '/registro-proveedor',
    ...CATEGORIAS_PRINCIPALES.map((c) => `/directorio?categoriaSlug=${c.slug}`),
    ...TAXONOMIA_TERRITORIAL.flatMap((p) => p.distritos.map((d) => `/${p.slug}/${d.slug}`)),
    ...articulos.map((a) => `/articulos/${a.slug}`),
    ...negocios.map((n) => `/proveedores/${n.id}`),
  ].map((ruta) => ({ url: `${base}${ruta}` }));
}
