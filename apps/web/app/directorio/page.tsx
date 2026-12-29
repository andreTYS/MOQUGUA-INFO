import Link from 'next/link';
import { SlidersHorizontal } from 'lucide-react';
import { CATEGORIAS_PRINCIPALES } from '@moqugua/shared';
import { Icono } from '@/components/Icono';
import { TarjetaProveedor } from '@/components/TarjetaProveedor';
import { FiltrosDirectorio } from '@/components/FiltrosDirectorio';
import { CercaDeMi } from '@/components/CercaDeMi';
import { PAGINA_VACIA, categoria, distrito, pedir, provincia, subcategoria, type Pagina } from '@/lib/datos';

export const metadata = { title: 'Directorio — moquegua.info' };

const CLAVES = ['q', 'provinciaSlug', 'distritoSlug', 'categoriaSlug', 'subcategoriaSlug', 'lat', 'lng', 'abierto', 'calificacion', 'pagina'] as const;

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DirectorioPage({ searchParams }: Props) {
  const crudos = await searchParams;
  // Solo se envían filtros conocidos y con valor (los selects vacíos llegan como "").
  const filtros: Record<string, string> = {};
  for (const k of CLAVES) {
    const v = crudos[k];
    if (typeof v === 'string' && v) filtros[k] = v;
  }
  const sub = subcategoria(filtros.subcategoriaSlug);
  if (sub) filtros.categoriaSlug = sub.categoriaSlug;

  const data = await pedir<Pagina>(`/proveedores?${new URLSearchParams(filtros)}`, PAGINA_VACIA);
  const titulo = sub?.nombre ?? categoria(filtros.categoriaSlug)?.nombre ?? 'Directorio';
  const lugar = distrito(filtros.distritoSlug)?.nombre ?? provincia(filtros.provinciaSlug)?.nombre ?? 'región Moquegua';
  const paginas = Math.ceil(data.total / data.porPagina);
  const enlacePagina = (n: number) => `/directorio?${new URLSearchParams({ ...filtros, pagina: String(n) })}`;

  return (
    <main className="contenedor grid grid-cols-1 gap-5 py-6 lg:grid-cols-[280px_1fr] lg:gap-8 lg:py-10">
      <aside className="order-2 space-y-3 lg:sticky lg:top-24 lg:order-none lg:self-start">
        <CercaDeMi />
        {/* En móvil los filtros se despliegan; en escritorio siempre visibles. */}
        <details className="tarjeta group lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-center gap-2 p-3 text-sm font-semibold">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filtrar resultados
          </summary>
          <div className="border-t border-arena-200 p-4"><FiltrosDirectorio key={JSON.stringify(filtros)} filtros={filtros} /></div>
        </details>
        <div className="tarjeta hidden p-4 lg:block"><FiltrosDirectorio key={JSON.stringify(filtros)} filtros={filtros} /></div>
        <Link href="/directorio" className="block text-center text-sm text-neutral-500 hover:text-vino-700">Limpiar filtros</Link>
      </aside>
      <section className="order-1 min-w-0 lg:order-none">
        <p className="rotulo">{lugar}</p>
        <h1 className="mt-1 text-3xl font-semibold text-vino-900">{titulo}</h1>
        <p className="mt-1 text-sm text-neutral-600">
          {data.total} {data.total === 1 ? 'resultado' : 'resultados'}
          {filtros.lat && ' a menos de 10 km de ti, del más cercano al más lejano'}
        </p>
        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:hidden">
          {CATEGORIAS_PRINCIPALES.map((c) => (
            <Link key={c.slug} href={`/directorio?categoriaSlug=${c.slug}`} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium ${filtros.categoriaSlug === c.slug ? 'bg-vino-700 text-white' : 'border border-arena-200 bg-white'}`}>
              <Icono nombre={c.slug} className="h-4 w-4" /> {c.nombre.split(' ')[0]}
            </Link>
          ))}
        </div>
        {filtros.categoriaSlug && (
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Subcategorías">
            {CATEGORIAS_PRINCIPALES.find((c) => c.slug === filtros.categoriaSlug)?.subcategorias.map((s) => (
              <Link key={s.slug} href={`/directorio?categoriaSlug=${filtros.categoriaSlug}&subcategoriaSlug=${s.slug}`} className={`rounded-full px-3 py-1.5 text-sm ${filtros.subcategoriaSlug === s.slug ? 'bg-vino-700 text-white' : 'border border-arena-200 bg-white'}`}>
                {s.nombre}
              </Link>
            ))}
          </div>
        )}
        <div className="mt-6 grid gap-3 xl:grid-cols-2">
          {data.items.map((p) => <TarjetaProveedor key={p.id} p={p} />)}
        </div>
        {data.items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-arena-200 p-10 text-center">
            <p className="font-semibold">Todavía no hay negocios con estos filtros</p>
            <p className="mt-1 text-sm text-neutral-600">¿Conoces alguno? Invítalo a registrarse, es gratis.</p>
            <Link href="/registro-proveedor" className="boton mt-5">Registrar un negocio</Link>
          </div>
        )}
        {paginas > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-4 text-sm" aria-label="Paginación">
            {data.pagina > 1 && <Link href={enlacePagina(data.pagina - 1)} className="boton-suave">Anterior</Link>}
            <span>Página {data.pagina} de {paginas}</span>
            {data.pagina < paginas && <Link href={enlacePagina(data.pagina + 1)} className="boton-suave">Siguiente</Link>}
          </nav>
        )}
      </section>
    </main>
  );
}
