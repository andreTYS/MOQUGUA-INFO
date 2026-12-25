import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clima } from '@/components/Clima';
import { TarjetaProveedor } from '@/components/TarjetaProveedor';
import { PAGINA_VACIA, TIPOS_ARTICULO, pedir, provincia, type Articulo, type Pagina } from '@/lib/datos';

interface Props {
  params: Promise<{ provinciaSlug: string; distritoSlug: string }>;
}

// La taxonomía es compartida con la API: no hace falta una llamada para validar la ruta.
function buscar(provinciaSlug: string, distritoSlug: string) {
  const prov = provincia(provinciaSlug);
  const dist = prov?.distritos.find((d) => d.slug === distritoSlug);
  return prov && dist ? { prov, dist } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { provinciaSlug, distritoSlug } = await params;
  const zona = buscar(provinciaSlug, distritoSlug);
  if (!zona) return {};
  return {
    title: `${zona.dist.nombre}, ${zona.prov.nombre} — moquegua.info`,
    description: `Servicios, comercios, turismo y cultura de ${zona.dist.nombre}, provincia de ${zona.prov.nombre}, Moquegua.`,
  };
}

export default async function DistritoPage({ params }: Props) {
  const { provinciaSlug, distritoSlug } = await params;
  const zona = buscar(provinciaSlug, distritoSlug);
  if (!zona) notFound();
  const { prov, dist } = zona;
  const filtro = `provinciaSlug=${provinciaSlug}&distritoSlug=${distritoSlug}`;
  const [negocios, articulos] = await Promise.all([
    pedir<Pagina>(`/proveedores?${filtro}&porPagina=6`, PAGINA_VACIA),
    pedir<Articulo[]>(`/articulos?${filtro}`, []),
  ]);

  return (
    <main>
      <section className="bg-gradient-to-br from-vino-900 to-vino-600 py-16 text-white">
        <div className="contenedor">
          <p className="text-sm font-semibold text-sol-300">Provincia de {prov.nombre}</p>
          <h1 className="mt-2 text-4xl font-semibold md:text-5xl">{dist.nombre}</h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/directorio?${filtro}`} className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-vino-900">Ver directorio de {dist.nombre}</Link>
            <Link href="/emergencias" className="rounded-xl px-5 py-3 text-sm font-semibold ring-1 ring-white/40">Emergencias</Link>
          </div>
        </div>
      </section>
      <div className="contenedor space-y-14 pt-12">
        <Clima lugares={[[dist.slug, dist.nombre]]} />
        <section>
          <h2 className="text-2xl font-semibold text-vino-900">Negocios y servicios</h2>
          {negocios.items.length > 0 ? (
            <div className="mt-5 grid gap-3 lg:grid-cols-3">{negocios.items.map((p) => <TarjetaProveedor key={p.id} p={p} />)}</div>
          ) : (
            <p className="mt-3 text-sm text-neutral-600">Aún no hay negocios publicados aquí. <Link href="/registro-proveedor" className="font-semibold text-vino-600">Registra el primero →</Link></p>
          )}
        </section>
        {articulos.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold text-vino-900">Conoce {dist.nombre}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {articulos.map((a) => (
                <Link key={a.slug} href={`/articulos/${a.slug}`} className="tarjeta-enlace p-6">
                  <p className="rotulo">{TIPOS_ARTICULO[a.tipo] ?? a.tipo}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold">{a.titulo}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
