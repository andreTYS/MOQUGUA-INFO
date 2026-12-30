import type { LineaTransporte } from '@moqugua/shared';
import { apiAdmin } from '@/lib/admin';
import { EditorLineas } from './EditorLineas';

export default async function TransporteAdminPage() {
  const lineas = await apiAdmin<LineaTransporte[]>('/transporte/lineas');
  return (
    <main>
      <h1 className="text-3xl font-semibold text-vino-900">Líneas de combi</h1>
      <p className="mt-1 text-sm text-neutral-600">Toca el mapa siguiendo el recorrido, calle por calle, en el sentido de ida.</p>
      <EditorLineas lineas={lineas} />
    </main>
  );
}
