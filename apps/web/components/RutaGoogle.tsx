'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bus, Car, ExternalLink, Footprints, LocateFixed } from 'lucide-react';

export type Posicion = { lat: number; lng: number };

// Mapa de Google dentro de la web. Con clave se usa la API oficial (Embed, sin costo);
// sin clave, la dirección clásica de inserción, que Google no garantiza.
function direccion(clave: string | undefined, destino: Posicion, modo: 'walking' | 'driving', origen?: Posicion) {
  const d = `${destino.lat},${destino.lng}`;
  const o = origen && `${origen.lat},${origen.lng}`;
  if (clave) {
    const base = `https://www.google.com/maps/embed/v1/${o ? 'directions' : 'place'}`;
    const datos: Record<string, string> = o ? { origin: o, destination: d, mode: modo } : { q: d };
    return `${base}?${new URLSearchParams({ key: clave, language: 'es', ...datos })}`;
  }
  const datos: Record<string, string> = o ? { saddr: o, daddr: d, dirflg: modo === 'walking' ? 'w' : 'd' } : { q: d, z: '16' };
  return `https://maps.google.com/maps?${new URLSearchParams({ hl: 'es', output: 'embed', ...datos })}`;
}

export function RutaGoogle({ destino, nombre, clave, origen, alUbicar }: { destino: Posicion; nombre: string; clave?: string; origen?: Posicion; alUbicar?: (p: Posicion) => void }) {
  const [modo, setModo] = useState<'walking' | 'driving'>('driving');
  const [propio, setPropio] = useState<Posicion>();
  const [aviso, setAviso] = useState('');
  const desde = origen ?? propio;

  function ubicar() {
    setAviso('Ubicándote…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const p = { lat: coords.latitude, lng: coords.longitude };
        setPropio(p);
        alUbicar?.(p);
        setAviso('');
      },
      () => setAviso('No pudimos ubicarte. Revisa los permisos.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const pestana = (activa: boolean) => `flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-semibold ${activa ? 'bg-vino-700 text-white' : 'border border-arena-200'}`;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button type="button" aria-pressed={modo === 'driving'} onClick={() => setModo('driving')} className={pestana(modo === 'driving')}><Car className="h-4 w-4" aria-hidden="true" /> En carro</button>
        <button type="button" aria-pressed={modo === 'walking'} onClick={() => setModo('walking')} className={pestana(modo === 'walking')}><Footprints className="h-4 w-4" aria-hidden="true" /> A pie</button>
        <Link href={`/transporte?destino=${destino.lat},${destino.lng}`} className={pestana(false)}><Bus className="h-4 w-4" aria-hidden="true" /> Combi</Link>
      </div>
      {!desde && (
        <button type="button" onClick={ubicar} className="boton w-full"><LocateFixed className="h-4 w-4" aria-hidden="true" /> Trazar ruta desde donde estoy</button>
      )}
      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      <iframe title={`Mapa de ${nombre}`} src={direccion(clave, destino, modo, desde)} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-2xl border border-arena-200 md:h-96" />
      <a href={`https://www.google.com/maps/dir/?api=1&destination=${destino.lat},${destino.lng}&travelmode=${modo}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 text-sm font-semibold text-vino-700">
        <ExternalLink className="h-4 w-4" aria-hidden="true" /> Abrir en Google Maps
      </a>
    </div>
  );
}
