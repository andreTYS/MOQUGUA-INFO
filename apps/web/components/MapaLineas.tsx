'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Coordenada } from '@moqugua/shared';

export interface Trazo { puntos: Coordenada[]; color: string; punteado?: boolean }
export interface Marca { punto: Coordenada; texto: string; color: string }

// Mapa con recorridos y marcas; al tocarlo devuelve el punto.
export function MapaLineas({ trazos, marcas, alTocar, encuadre }: { trazos: Trazo[]; marcas: Marca[]; alTocar?: (p: Coordenada) => void; encuadre?: Coordenada[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const tocar = useRef(alTocar);
  const [mapa, setMapa] = useState<{ L: typeof import('leaflet'); m: import('leaflet').Map; capa: import('leaflet').LayerGroup }>();

  useEffect(() => { tocar.current = alTocar; }, [alTocar]);

  useEffect(() => {
    let m: import('leaflet').Map | undefined;
    let cancelado = false;
    import('leaflet').then((L) => {
      if (cancelado || !caja.current) return;
      m = L.map(caja.current).setView([-17.195, -70.935], 13);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; colaboradores de OpenStreetMap' }).addTo(m);
      m.on('click', (e) => tocar.current?.([+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]));
      setMapa({ L, m, capa: L.layerGroup().addTo(m) });
    });
    return () => {
      cancelado = true;
      m?.remove();
    };
  }, []);

  useEffect(() => {
    if (!mapa) return;
    const { L, capa } = mapa;
    capa.clearLayers();
    for (const t of trazos) L.polyline(t.puntos, { color: t.color, weight: 5, opacity: 0.85, dashArray: t.punteado ? '6 8' : undefined }).addTo(capa);
    for (const x of marcas) {
      const nombre = document.createElement('span');
      nombre.textContent = x.texto;
      L.circleMarker(x.punto, { radius: 8, color: '#fff', weight: 3, fillColor: x.color, fillOpacity: 1 }).bindTooltip(nombre).addTo(capa);
    }
  }, [mapa, trazos, marcas]);

  useEffect(() => {
    if (mapa && encuadre?.length) mapa.m.fitBounds(encuadre, { padding: [30, 30], maxZoom: 16, animate: false });
  }, [mapa, encuadre]);

  return <div ref={caja} className="relative z-0 h-[45vh] min-h-72 w-full overflow-hidden rounded-3xl border border-arena-200 md:h-[60vh]" />;
}
