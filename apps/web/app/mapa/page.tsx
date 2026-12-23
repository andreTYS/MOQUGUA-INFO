import type { Metadata } from 'next';
import { Mapa } from '@/components/Mapa';
import { PAGINA_VACIA, pedir, type Ficha, type Pagina } from '@/lib/datos';

export const metadata: Metadata = { title: 'Mapa de negocios' };
export const dynamic = 'force-dynamic';

type ConPunto = Ficha & { ubicacion?: { coordinates: [number, number] } | null };

export default async function MapaPage() {
  const { items } = await pedir<Pagina>('/proveedores?porPagina=200', PAGINA_VACIA);
  const puntos = (items as ConPunto[]).flatMap((p) =>
    p.ubicacion ? [{ id: p.id, nombre: p.razonSocialONombre, lng: p.ubicacion.coordinates[0], lat: p.ubicacion.coordinates[1] }] : [],
  );
  return (
    <main className="contenedor py-6">
      <h1 className="text-3xl font-semibold text-vino-900">Mapa de negocios</h1>
      <p className="mt-1 mb-4 text-sm text-neutral-600">{puntos.length} negocios con ubicación. Toca un punto para ver su ficha.</p>
      <Mapa puntos={puntos} />
    </main>
  );
}
