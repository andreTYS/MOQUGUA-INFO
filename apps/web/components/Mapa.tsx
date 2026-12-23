'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

export interface Punto { id: string; nombre: string; lat: number; lng: number }

export function Mapa({ puntos }: { puntos: Punto[] }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapa: import('leaflet').Map | undefined;
    let cancelado = false;
    // Leaflet necesita `window`: se carga solo en el navegador.
    import('leaflet').then((L) => {
      if (cancelado || !caja.current) return;
      mapa = L.map(caja.current).setView([-17.19, -70.93], 9);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; colaboradores de OpenStreetMap',
      }).addTo(mapa);
      for (const p of puntos) {
        // El nombre lo escribe el usuario: se inserta como texto, nunca como HTML.
        const enlace = document.createElement('a');
        enlace.href = `/proveedores/${p.id}`;
        enlace.textContent = p.nombre;
        L.circleMarker([p.lat, p.lng], { radius: 9, color: '#fff', weight: 2, fillColor: '#6f1d37', fillOpacity: 1 })
          .bindPopup(enlace)
          .addTo(mapa);
      }
      if (puntos.length) mapa.fitBounds(puntos.map((p) => [p.lat, p.lng] as [number, number]), { padding: [30, 30], maxZoom: 15 });
    });
    return () => {
      cancelado = true;
      mapa?.remove();
    };
  }, [puntos]);

  return <div ref={caja} className="relative z-0 h-[65vh] w-full overflow-hidden rounded-3xl border border-arena-200" />;
}
