'use client';

import { useState } from 'react';

export function CercaDeMi() {
  const [estado, setEstado] = useState<'listo' | 'buscando' | 'error'>('listo');

  function ubicar() {
    setEstado('buscando');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const params = new URLSearchParams(window.location.search);
        params.set('lat', coords.latitude.toFixed(5));
        params.set('lng', coords.longitude.toFixed(5));
        params.delete('pagina');
        window.location.search = params.toString();
      },
      () => setEstado('error'),
      { timeout: 10000 },
    );
  }

  return (
    <div>
      <button type="button" onClick={ubicar} className="boton-suave w-full">
        {estado === 'buscando' ? 'Ubicándote...' : '📍 Cerca de mí'}
      </button>
      {estado === 'error' && <p className="mt-1 text-xs text-red-700">No pudimos obtener tu ubicación. Revisa los permisos del navegador.</p>}
    </div>
  );
}
