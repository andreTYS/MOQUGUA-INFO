'use client';

import { BotonAvisos } from '@/components/BotonAvisos';
import { cambiarAvisos } from './acciones';

export function AvisosNegocio({ id }: { id: string }) {
  return (
    <BotonAvisos
      destino={`proveedor:${id}`}
      texto="Avísame de pedidos nuevos"
      accion={(datos, activar) => cambiarAvisos(id, { endpoint: datos.endpoint, keys: datos.keys }, activar)}
    />
  );
}
