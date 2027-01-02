'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

export interface Pin { id: string; nombre: string; lat: number; lng: number }

type Estado = { L: typeof import('leaflet'); mapa: import('leaflet').Map; capa: import('leaflet').LayerGroup };

// Los pines llevan el mismo número que las tarjetas de la lista.
export function MapaNumerado({ pines, elegido, yo, alElegir }: { pines: Pin[]; elegido?: string; yo?: { lat: number; lng: number }; alElegir: (id: string) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<Estado>();

  useEffect(() => {
    let mapa: import('leaflet').Map | undefined;
    let cancelado = false;
    import('leaflet').then((L) => {
      if (cancelado || !caja.current) return;
      mapa = L.map(caja.current).setView([-17.19, -70.93], 12);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; colaboradores de OpenStreetMap' }).addTo(mapa);
      setEstado({ L, mapa, capa: L.layerGroup().addTo(mapa) });
    });
    return () => {
      cancelado = true;
      mapa?.remove();
    };
  }, []);

  useEffect(() => {
    if (!estado) return;
    const { mapa } = estado;
    const puntos: [number, number][] = pines.map((p) => [p.lat, p.lng]);
    if (yo) puntos.push([yo.lat, yo.lng]);
    if (puntos.length) mapa.fitBounds(puntos, { padding: [30, 30], maxZoom: 16, animate: false });
  }, [estado, pines, yo]);

  useEffect(() => {
    if (!estado) return;
    const { L, capa, mapa } = estado;
    capa.clearLayers();
    const estilo = getComputedStyle(document.documentElement);
    const color = estilo.getPropertyValue('--color-vino-700').trim() || '#6f1d37';
    const resalte = estilo.getPropertyValue('--color-sol-500').trim() || '#c66a12';
    pines.forEach((p, i) => {
      const activo = p.id === elegido;
      const lado = activo ? 38 : 28;
      const html = `<span style="display:flex;width:${lado}px;height:${lado}px;align-items:center;justify-content:center;border-radius:50%;background:${activo ? resalte : color};color:#fff;border:2px solid #fff;font:700 13px system-ui;box-shadow:0 2px 6px #0006">${i + 1}</span>`;
      L.marker([p.lat, p.lng], { icon: L.divIcon({ html, className: '', iconSize: [lado, lado] }), title: p.nombre, zIndexOffset: activo ? 1000 : 0 })
        .on('click', () => alElegir(p.id))
        .addTo(capa);
      if (activo) mapa.panTo([p.lat, p.lng]);
    });
    if (yo) L.circleMarker([yo.lat, yo.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#1d6fd8', fillOpacity: 1 }).bindTooltip('Estás aquí').addTo(capa);
  }, [estado, pines, elegido, yo, alElegir]);

  return <div ref={caja} className="relative z-0 h-full w-full overflow-hidden rounded-3xl border border-arena-200" />;
}
