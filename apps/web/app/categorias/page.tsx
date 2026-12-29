import type { Metadata } from 'next';
import Link from 'next/link';
import { CATEGORIAS_PRINCIPALES } from '@moqugua/shared';
import { Icono } from '@/components/Icono';
import { pedir } from '@/lib/datos';

export const metadata: Metadata = {
  title: 'Categorías',
  description: 'Oficios, comercios, gastronomía, turismo y servicios de Moquegua por categoría.',
};
export const dynamic = 'force-dynamic';

type Conteo = { categoria: string; subcategoria: string | null; total: number };

export default async function CategoriasPage() {
  const conteo = await pedir<Conteo[]>('/proveedores/conteo', []);
  const sumar = (filas: Conteo[]) => filas.reduce((s, f) => s + f.total, 0);

  return (
    <main className="contenedor py-6 md:py-10">
      <h1 className="text-3xl font-semibold text-vino-900">Categorías</h1>
      <Link href="/solicitar" className="mt-2 inline-block text-sm font-semibold text-vino-600">¿Necesitas un servicio? Pídelo aquí →</Link>
      <nav aria-label="Ir a categoría" className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {CATEGORIAS_PRINCIPALES.map((c) => (
          <a key={c.slug} href={`#${c.slug}`} className="flex shrink-0 items-center gap-1.5 rounded-full border border-arena-200 bg-white px-3.5 py-2 text-sm font-medium">
            <Icono nombre={c.slug} className="h-4 w-4" /> {c.nombre.split(' ')[0]}
          </a>
        ))}
      </nav>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {CATEGORIAS_PRINCIPALES.map((c) => {
          const propias = conteo.filter((f) => f.categoria === c.slug);
          return (
            <section key={c.slug} id={c.slug} className="tarjeta scroll-mt-20 p-4 md:p-5">
              <Link href={`/directorio?categoriaSlug=${c.slug}`} className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-vino-600 to-(--hondo) text-white">
                  <Icono nombre={c.slug} className="h-6 w-6" />
                </span>
                <span>
                  <h2 className="font-semibold text-vino-900">{c.nombre}</h2>
                  <span className="text-sm text-neutral-500">{sumar(propias)} publicados · Ver todos</span>
                </span>
              </Link>
              <ul className="mt-4 grid grid-cols-2 gap-2">
                {c.subcategorias.map((s) => {
                  const n = sumar(propias.filter((f) => f.subcategoria === s.slug));
                  return (
                    <li key={s.slug}>
                      <Link href={`/directorio?categoriaSlug=${c.slug}&subcategoriaSlug=${s.slug}`} className="flex h-full min-h-12 items-center justify-between gap-2 rounded-xl border border-arena-200 px-3 py-2 text-sm hover:border-vino-600">
                        <span className={n ? 'font-medium' : 'text-neutral-500'}>{s.nombre}</span>
                        {n > 0 && <span className="rounded-full bg-vino-100 px-2 text-xs font-semibold text-vino-700">{n}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
