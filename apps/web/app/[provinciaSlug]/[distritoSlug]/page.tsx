import { notFound } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import type { Metadata } from 'next';

interface Distrito {
  nombre: string;
  slug: string;
  provincia: { nombre: string; slug: string };
}

interface Props {
  params: Promise<{ provinciaSlug: string; distritoSlug: string }>;
}

async function obtenerDistrito(provinciaSlug: string, distritoSlug: string) {
  try {
    return await apiFetch<Distrito>(`/territorial/${provinciaSlug}/${distritoSlug}`);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { provinciaSlug, distritoSlug } = await params;
  const distrito = await obtenerDistrito(provinciaSlug, distritoSlug);
  if (!distrito) return {};
  return {
    title: `${distrito.nombre}, ${distrito.provincia.nombre} — moquegua.info`,
    description: `Servicios, comercios, turismo y noticias de ${distrito.nombre}, provincia de ${distrito.provincia.nombre}, Moquegua.`,
  };
}

// Landing Territorial (PRD secc. 2): moquegua.info/:provincia/:distrito,
// integrando proveedores cercanos, clima, historia y noticias de la zona.
export default async function DistritoPage({ params }: Props) {
  const { provinciaSlug, distritoSlug } = await params;
  const distrito = await obtenerDistrito(provinciaSlug, distritoSlug);
  if (!distrito) notFound();

  let articulos: Array<{ slug: string; titulo: string; tipo: string }> = [];
  try {
    articulos = await apiFetch(`/articulos?provinciaSlug=${provinciaSlug}&distritoSlug=${distritoSlug}`);
  } catch {
    // Hub cultural aún sin contenido para este distrito.
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <p className="text-sm text-neutral-500">{distrito!.provincia.nombre}</p>
      <h1 className="text-3xl font-bold">{distrito!.nombre}</h1>

      <a
        href={`/directorio?provinciaSlug=${provinciaSlug}&distritoSlug=${distritoSlug}`}
        className="mt-4 inline-block rounded-lg bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-700"
      >
        Ver directorio de {distrito!.nombre}
      </a>

      {articulos.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold">Sobre {distrito!.nombre}</h2>
          <ul className="mt-3 space-y-2">
            {articulos.map((a) => (
              <li key={a.slug}>
                <a href={`/articulos/${a.slug}`} className="text-emerald-700 hover:underline">
                  {a.titulo}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
