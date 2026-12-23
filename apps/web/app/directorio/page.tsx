import Link from 'next/link';
import { TarjetaProveedor } from '@/components/TarjetaProveedor';
import { FiltrosDirectorio } from '@/components/FiltrosDirectorio';
import { CercaDeMi } from '@/components/CercaDeMi';
import { PAGINA_VACIA, categoria, distrito, pedir, provincia, subcategoria, type Pagina } from '@/lib/datos';

export const metadata = { title: 'Directorio — moquegua.info' };

const CLAVES = ['q', 'provinciaSlug', 'distritoSlug', 'categoriaSlug', 'subcategoriaSlug', 'lat', 'lng', 'pagina'] as const;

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
    <main className="contenedor grid gap-8 py-10 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
        <div className="tarjeta space-y-3 p-4">
          <FiltrosDirectorio key={JSON.stringify(filtros)} filtros={filtros} />
          <CercaDeMi />
          <Link href="/directorio" className="block text-center text-sm text-neutral-500 hover:text-vino-700">Limpiar filtros</Link>
        </div>
      </aside>
      <section>
        <p className="rotulo">{lugar}</p>
        <h1 className="mt-1 text-3xl font-semibold text-vino-900">{titulo}</h1>
        <p className="mt-1 text-sm text-neutral-600">
          {data.total} {data.total === 1 ? 'resultado' : 'resultados'}
          {filtros.lat && ' a menos de 10 km de ti, del más cercano al más lejano'}
        </p>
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
