import { PUNTOS_INICIALES } from '@moqugua/shared';
import { pedir } from '@/lib/datos';
import { Puntos, type Publico } from './Puntos';

export const metadata = { title: 'Puntos y cupones — moquegua.info' };
export const dynamic = 'force-dynamic';

export default async function PuntosPage() {
  const publico = await pedir<Publico>('/puntos', { reglas: PUNTOS_INICIALES, ranking: [], cupones: [] });
  return (
    <main className="contenedor max-w-xl py-5">
      <h1 className="mb-4 text-2xl font-semibold text-vino-900 md:text-3xl">Puntos y cupones</h1>
      <Puntos publico={publico} />
      <p className="mt-4 text-xs text-neutral-500">Los puntos no son dinero y no se pueden vender ni cambiar por efectivo.</p>
    </main>
  );
}
