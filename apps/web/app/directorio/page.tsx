import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { CATEGORIAS_PRINCIPALES, type Proveedor } from '@moqugua/shared';
import { BuscadorDirectorio } from '@/components/BuscadorDirectorio';
import { ICONOS_CATEGORIA } from '@/lib/categorias';

interface Respuesta {
  items: Proveedor[];
  total: number;
  pagina: number;
  porPagina: number;
}

interface Props {
  searchParams: Promise<{ q?: string; provinciaSlug?: string; distritoSlug?: string; categoriaSlug?: string }>;
}

function chip(activo: boolean) {
  return `rounded-full px-3 py-1.5 text-sm ${activo ? 'bg-vino-700 text-white' : 'border border-arena-200 bg-white hover:border-vino-600'}`;
}

export default async function DirectorioPage({ searchParams }: Props) {
  const filtros = await searchParams;
  const params = new URLSearchParams(filtros as Record<string, string>);

  let data: Respuesta = { items: [], total: 0, pagina: 1, porPagina: 20 };
  try {
    data = await apiFetch<Respuesta>(`/proveedores?${params.toString()}`);
  } catch {
    // La API puede no estar levantada todavía en este entorno de desarrollo.
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-extrabold text-vino-900">Directorio</h1>
      <p className="mt-1 text-sm text-neutral-600">{data.total} proveedores encontrados</p>

      <div className="mt-5">
        <BuscadorDirectorio placeholder="Busca por nombre o descripción..." />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/directorio" className={chip(!filtros.categoriaSlug)}>Todas</Link>
        {CATEGORIAS_PRINCIPALES.map((c) => (
          <Link key={c.slug} href={`/directorio?categoriaSlug=${c.slug}`} className={chip(filtros.categoriaSlug === c.slug)}>
            {ICONOS_CATEGORIA[c.slug]} {c.nombre}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {data.items.map((p) => (
          <Link
            key={p.id}
            href={`/proveedores/${p.id}`}
            className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{p.razonSocialONombre}</h2>
              {p.selloVerificado && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                  Verificado
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-neutral-600">{p.descripcion}</p>
          </Link>
        ))}
        {data.items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-arena-200 p-8 text-center sm:col-span-2">
            <p className="text-neutral-600">Todavía no hay negocios aquí.</p>
            <Link href="/registro-proveedor" className="mt-3 inline-block font-semibold text-vino-600">
              Registra el primero →
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
