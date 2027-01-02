'use client';

import { useState } from 'react';
import { LocateFixed } from 'lucide-react';

// Toma el punto del teléfono: quien atiende solo tiene que estar en su local.
export function MiUbicacion({ guardada }: { guardada?: boolean }) {
  const [punto, setPunto] = useState<{ lat: number; lng: number }>();
  const [estado, setEstado] = useState('');

  function ubicar() {
    setEstado('Ubicándote…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPunto({ lat: coords.latitude, lng: coords.longitude });
        setEstado('');
      },
      () => setEstado('No pudimos ubicarte. Revisa los permisos.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="text-sm">
      {punto && <><input type="hidden" name="lat" value={punto.lat} /><input type="hidden" name="lng" value={punto.lng} /></>}
      <button type="button" onClick={ubicar} className="boton-suave w-full">
        <LocateFixed className="h-4 w-4" aria-hidden="true" />
        {punto ? 'Ubicación lista' : guardada ? 'Actualizar mi punto en el mapa' : 'Marcar mi local en el mapa'}
      </button>
      <p className="mt-1 text-xs text-neutral-500" role="status">{estado || (punto ? 'Se guardará al enviar.' : 'Tócalo estando en tu local.')}</p>
    </div>
  );
}
