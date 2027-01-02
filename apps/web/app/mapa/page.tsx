import type { Metadata } from 'next';
import { todosLosNegocios, type Ficha } from '@/lib/datos';
import { Explorar, type Lugar } from './Explorar';

export const metadata: Metadata = { title: 'Buscar en el mapa' };
export const dynamic = 'force-dynamic';

type ConPunto = Ficha & { ubicacion?: { coordinates: [number, number] } | null };

export default async function MapaPage({ searchParams }: { searchParams: Promise<{ q?: string; categoria?: string }> }) {
  const inicial = await searchParams;
  const lugares: Lugar[] = ((await todosLosNegocios()) as ConPunto[]).flatMap((p) =>
    p.ubicacion
      ? [{ id: p.id, nombre: p.razonSocialONombre, categoria: p.categoriaSlug, subcategoria: p.subcategoriaSlug, distrito: p.distritoSlug, direccion: p.direccionReferencial, lat: p.ubicacion.coordinates[1], lng: p.ubicacion.coordinates[0], whatsapp: p.contacto?.whatsapp, telefono: p.contacto?.telefono, sello: p.selloVerificado, horario: p.horario }]
      : [],
  );
  return <Explorar key={`${inicial.q}|${inicial.categoria}`} lugares={lugares} clave={process.env.GOOGLE_MAPS_KEY || undefined} inicial={inicial} />;
}
