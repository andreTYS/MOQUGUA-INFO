'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Grape, Landmark, Mountain, Waves } from 'lucide-react';
import type { Coordenada } from '@moqugua/shared';
import { MapaLineas, type Marca } from './MapaLineas';

// Rutas temáticas del PRD (secc. 4.1 y 5). Los puntos son referencias aproximadas, no un trazado por carretera.
const RUTAS: { nombre: string; Dibujo: typeof Grape; texto: string; href: string; fondo: string; color: string; puntos: [string, number, number][] }[] = [
  { nombre: 'Ruta del Vino y Pisco', Dibujo: Grape, texto: 'Bodegas y pisqueras de los valles.', href: '/directorio?subcategoriaSlug=bodegas-vitivinicolas', fondo: 'from-(--ruta1a) to-(--hondo)', color: '#8a1f4d', puntos: [['Moquegua', -17.1934, -70.935], ['Valle de Samegua', -17.1805, -70.899]] },
  { nombre: 'Ruta del Ticsani', Dibujo: Mountain, texto: 'Volcán, altura y pueblos andinos.', href: '/mariscal-nieto/carumas', fondo: 'from-(--ruta2a) to-(--ruta2b)', color: '#a0561c', puntos: [['Torata', -17.0776, -70.8444], ['Carumas', -16.8097, -70.6943], ['Volcán Ticsani', -16.755, -70.595]] },
  { nombre: 'Playas de Ilo', Dibujo: Waves, texto: 'Puerto, malecón y litoral.', href: '/ilo/ilo', fondo: 'from-(--ruta3a) to-(--ruta3b)', color: '#0b6e99', puntos: [['Puerto de Ilo', -17.6439, -71.3453], ['Punta de Coles', -17.702, -71.378]] },
  { nombre: 'Centro histórico', Dibujo: Landmark, texto: 'Patrimonio de la ciudad de Moquegua.', href: '/mariscal-nieto/moquegua', fondo: 'from-olivo-600 to-(--ruta4b)', color: '#3f6b2a', puntos: [['Plaza de Armas de Moquegua', -17.1934, -70.935]] },
];

export function Rutas() {
  const [elegida, setElegida] = useState<number>();
  const [marcas, trazos, encuadre] = useMemo(() => {
    const visibles = elegida === undefined ? RUTAS : [RUTAS[elegida]];
    const marcas: Marca[] = visibles.flatMap((r) => r.puntos.map(([texto, lat, lng]) => ({ punto: [lat, lng] as Coordenada, texto, color: r.color })));
    const trazos = visibles.filter((r) => r.puntos.length > 1).map((r) => ({ puntos: r.puntos.map(([, lat, lng]) => [lat, lng] as Coordenada), color: r.color, punteado: true }));
    return [marcas, trazos, marcas.map((m) => m.punto)] as const;
  }, [elegida]);

  return (
    <div className="mt-6 space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {[undefined, 0, 1, 2, 3].map((n) => (
          <button key={n ?? 'todas'} type="button" aria-pressed={elegida === n} onClick={() => setElegida(n)} className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${elegida === n ? 'border-vino-600 bg-vino-50' : 'border-arena-200 bg-(--superficie)'}`}>
            {n !== undefined && <span className="h-3 w-3 rounded-full" style={{ background: RUTAS[n].color }} />}
            {n === undefined ? 'Todas' : RUTAS[n].nombre}
          </button>
        ))}
      </div>
      <MapaLineas marcas={marcas} trazos={trazos} encuadre={encuadre} clase="relative z-0 h-72 w-full overflow-hidden rounded-3xl border border-arena-200 md:h-96" />
      <p className="text-xs text-neutral-500">Toca un punto para ver su nombre. Ubicaciones aproximadas.</p>
      <div className="carrusel sm:grid-cols-2 lg:grid-cols-4">
        {RUTAS.map((r, n) => (
          <Link key={r.nombre} href={r.href} onMouseEnter={() => setElegida(n)} className={`group relative flex min-h-52 flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white ring-1 ring-white/15 ring-inset ${r.fondo}`}>
            <r.Dibujo className="absolute -top-4 -right-4 h-32 w-32 text-white/10" strokeWidth={1.25} aria-hidden="true" />
            <span className="mb-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-sol-300/60"><r.Dibujo className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" /></span>
            <h3 className="mt-6 font-display text-xl font-semibold">{r.nombre}</h3>
            <p className="mt-1 text-sm opacity-80">{r.texto}</p>
            <span className="mt-4 flex items-center gap-2 text-sm font-semibold text-sol-300">
              Explorar <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
