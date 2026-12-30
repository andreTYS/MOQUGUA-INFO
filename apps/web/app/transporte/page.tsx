import type { Metadata } from 'next';
import type { LineaTransporte } from '@moqugua/shared';
import { pedir, todosLosNegocios, type Ficha } from '@/lib/datos';
import { Transporte, type Lugar } from './Transporte';

export const metadata: Metadata = { title: 'Combis y cómo llegar — moquegua.info' };
export const dynamic = 'force-dynamic';

type ConPunto = Ficha & { ubicacion?: { coordinates: [number, number] } | null };

export default async function TransportePage({ searchParams }: { searchParams: Promise<{ destino?: string }> }) {
  const [lineas, negocios] = await Promise.all([pedir<LineaTransporte[]>('/transporte/lineas', []), todosLosNegocios()]);
  const lugares: Lugar[] = (negocios as ConPunto[]).flatMap((p) =>
    p.ubicacion ? [{ nombre: p.razonSocialONombre, punto: [p.ubicacion.coordinates[1], p.ubicacion.coordinates[0]] }] : [],
  );
  const [lat, lng] = ((await searchParams).destino ?? '').split(',').map(Number);
  return (
    <main>
      <Transporte lineas={lineas} lugares={lugares} destinoInicial={Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : undefined} />
    </main>
  );
}
