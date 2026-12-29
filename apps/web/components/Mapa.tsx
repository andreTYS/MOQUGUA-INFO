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
      const actual = mapa;
      const color = getComputedStyle(document.documentElement).getPropertyValue('--color-vino-700').trim() || '#6f1d37';
      const capa = L.layerGroup().addTo(actual);
      // Agrupa los pines cercanos según el acercamiento; al tocar un grupo, se acerca.
      const dibujar = () => {
        capa.clearLayers();
        const zoom = actual.getZoom();
        const grupos = new Map<string, Punto[]>();
        for (const p of puntos) {
          const xy = actual.project([p.lat, p.lng], zoom);
          const celda = zoom >= 18 ? p.id : `${Math.floor(xy.x / 48)}:${Math.floor(xy.y / 48)}`;
          grupos.set(celda, [...(grupos.get(celda) ?? []), p]);
        }
        for (const grupo of grupos.values()) {
          if (grupo.length === 1) {
            const [p] = grupo;
            // El nombre lo escribe el usuario: se inserta como texto, nunca como HTML.
            const enlace = document.createElement('a');
            enlace.href = `/proveedores/${p.id}`;
            enlace.textContent = p.nombre;
            L.circleMarker([p.lat, p.lng], { radius: 9, color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 }).bindPopup(enlace).addTo(capa);
          } else {
            const centro = L.latLngBounds(grupo.map((p) => [p.lat, p.lng] as [number, number])).getCenter();
            const html = `<span style="display:flex;width:34px;height:34px;align-items:center;justify-content:center;border-radius:50%;background:${color};color:#fff;border:2px solid #fff;font-weight:700">${grupo.length}</span>`;
            L.marker(centro, { icon: L.divIcon({ html, className: '', iconSize: [34, 34] }), title: `${grupo.length} negocios` })
              .on('click', () => actual.setView(centro, Math.min(zoom + 2, 18)))
              .addTo(capa);
          }
        }
      };
      actual.on('zoomend', dibujar);
      if (puntos.length) mapa.fitBounds(puntos.map((p) => [p.lat, p.lng] as [number, number]), { padding: [30, 30], maxZoom: 15, animate: false });
      dibujar();
    });
    return () => {
      cancelado = true;
      mapa?.remove();
    };
  }, [puntos]);

  return <div ref={caja} className="relative z-0 h-[65vh] w-full overflow-hidden rounded-3xl border border-arena-200" />;
}
