'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { LocateFixed, RefreshCw } from 'lucide-react';
import { distanciaMetros } from '@moqugua/shared';
import { pedirUbicacion, ubicacionGuardada, type Ubicacion } from '@/lib/ubicacion';
import type { Ficha, Pagina } from '@/lib/datos';
import { Icono } from './Icono';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';
type Cercano = Ficha & { ubicacion?: { coordinates: [number, number] } | null; metros?: number };

async function cerca(u: Ubicacion, filtro = ''): Promise<Cercano[]> {
  const r = await fetch(`${API_URL}/proveedores?lat=${u.lat}&lng=${u.lng}&radioKm=40&porPagina=60${filtro}`);
  if (!r.ok) throw new Error();
  return ((await r.json()) as Pagina).items.map((p: Cercano) => {
    const c = p.ubicacion?.coordinates;
    return { ...p, metros: c ? distanciaMetros([u.lat, u.lng], [c[1], c[0]]) : undefined };
  });
}

export function CercaDeTi() {
  const [estado, setEstado] = useState<'pedir' | 'buscando' | 'listo' | 'error'>('pedir');
  const [local, setLocal] = useState<Cercano[]>([]);
  const [visita, setVisita] = useState<Cercano[]>([]);

  const cargar = useCallback(async (u: Ubicacion) => {
    setEstado('buscando');
    try {
      const [todos, turismo] = await Promise.all([cerca(u), cerca(u, '&categoriaSlug=turismo-y-hospitalidad')]);
      setLocal(todos.filter((p) => p.categoriaSlug !== 'turismo-y-hospitalidad').slice(0, 6));
      setVisita(turismo.slice(0, 6));
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, []);

  const ubicar = useCallback(() => {
    setEstado('buscando');
    pedirUbicacion().then(cargar, () => setEstado('error'));
  }, [cargar]);

  useEffect(() => {
    const u = ubicacionGuardada();
    if (u) void cargar(u);
    // Primera visita: se pide la ubicación una sola vez; luego queda el botón.
    else if (!localStorage.getItem('ubicacionPedida')) {
      try { localStorage.setItem('ubicacionPedida', '1'); } catch {}
      ubicar();
    }
  }, [cargar, ubicar]);

  if (estado !== 'listo') {
    return (
      <section className="contenedor">
        <div className="tarjeta flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Activa tu ubicación</h2>
            <p className="text-sm text-neutral-600">{estado === 'error' ? 'No pudimos ubicarte. Revisa el permiso de ubicación.' : 'Te mostramos lo que tienes cerca y qué visitar.'}</p>
          </div>
          <button type="button" onClick={ubicar} disabled={estado === 'buscando'} className="boton shrink-0">
            <LocateFixed className="h-4 w-4" aria-hidden="true" /> {estado === 'buscando' ? 'Ubicándote...' : 'Usar mi ubicación'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="contenedor space-y-6">
      {local.length === 0 && visita.length === 0 && (
        <div className="tarjeta p-5">
          <p className="font-semibold">Todavía no hay negocios a 40 km de ti.</p>
          <p className="text-sm text-neutral-600">Si vienes de visita, explora las <Link href="/#rutas" className="font-semibold text-vino-700 underline">rutas de Moquegua</Link>.</p>
        </div>
      )}
      <Fila titulo="Cerca de ti" lista={local} actualizar={ubicar} />
      <Fila titulo="Para visitar cerca" lista={visita} />
    </section>
  );
}

function Fila({ titulo, lista, actualizar }: { titulo: string; lista: Cercano[]; actualizar?: () => void }) {
  if (!lista.length) return null;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-vino-900">{titulo}</h2>
        {actualizar && <button type="button" onClick={actualizar} className="flex items-center gap-1 text-sm font-semibold text-vino-600"><RefreshCw className="h-4 w-4" aria-hidden="true" /> Actualizar</button>}
      </div>
      <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
        {lista.map((p) => (
          <Link key={p.id} href={`/proveedores/${p.id}`} className="tarjeta-enlace w-40 shrink-0 snap-start p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-vino-50 text-vino-700"><Icono nombre={p.categoriaSlug} className="h-5 w-5" /></span>
            <span className="mt-3 line-clamp-2 text-sm font-semibold">{p.razonSocialONombre}</span>
            {p.metros !== undefined && <span className="mt-1 block text-xs text-neutral-500">{p.metros < 1000 ? `${Math.round(p.metros / 10) * 10} m` : `${(p.metros / 1000).toFixed(1)} km`}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
