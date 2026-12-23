import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import type { Proveedor } from '@moqugua/shared';

interface Respuesta {
  items: Proveedor[];
  total: number;
  pagina: number;
  porPagina: number;
}

interface Props {
  searchParams: Promise<{ q?: string; provinciaSlug?: string; distritoSlug?: string; categoriaSlug?: string }>;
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
      <h1 className="text-2xl font-bold">Directorio</h1>
      <p className="mt-1 text-sm text-neutral-600">{data.total} proveedores encontrados</p>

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
          <p className="text-neutral-500">
            Sin resultados todavía — o la API no está corriendo (ver docker-compose.yml).
          </p>
        )}
      </div>
    </main>
  );
}
