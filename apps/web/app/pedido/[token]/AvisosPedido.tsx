'use client';

import { BotonAvisos } from '@/components/BotonAvisos';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function AvisosPedido({ token }: { token: string }) {
  return (
    <BotonAvisos
      destino={`pedido:${token}`}
      texto="Avísame cuando llegue un precio"
      accion={async (datos, activar) =>
        (await fetch(`${API}/pedidos/${token}/avisos`, {
          method: activar ? 'POST' : 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(activar ? { endpoint: datos.endpoint, keys: datos.keys } : { endpoint: datos.endpoint }),
        })).ok
      }
    />
  );
}
