'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bus, Footprints, LocateFixed, MapPin, X } from 'lucide-react';
import { comoLlegar, type Coordenada, type LineaTransporte } from '@moqugua/shared';
import { MapaLineas, type Marca, type Trazo } from '@/components/MapaLineas';
import { pedirUbicacion, ubicacionGuardada } from '@/lib/ubicacion';

export interface Lugar { nombre: string; punto: Coordenada }
const metros = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);

export function Transporte({ lineas, lugares, destinoInicial }: { lineas: LineaTransporte[]; lugares: Lugar[]; destinoInicial?: Coordenada }) {
  const [origen, setOrigen] = useState<Coordenada>();
  const [destino, setDestino] = useState<Coordenada | undefined>(destinoInicial);
  const [marcando, setMarcando] = useState<'origen' | 'destino'>('destino');
  const [elegido, setElegido] = useState(0);
  const [vista, setVista] = useState<string>();
  const [aviso, setAviso] = useState('');
  const [texto, setTexto] = useState(() => lugares.find((l) => l.punto.join() === destinoInicial?.join())?.nombre ?? '');

  const aMano = useRef(false);

  // El punto de partida es donde está la persona, sin que tenga que tocar nada.
  useEffect(() => {
    const u = ubicacionGuardada();
    if (u) setOrigen([u.lat, u.lng]);
    pedirUbicacion().then(
      (nueva) => { if (!aMano.current) setOrigen([nueva.lat, nueva.lng]); },
      () => { if (!u) setMarcando('origen'); },
    );
  }, []);

  const viajes = useMemo(() => (origen && destino ? comoLlegar(lineas, origen, destino) : []), [lineas, origen, destino]);
  const viaje = viajes[elegido];

  const trazos: Trazo[] = useMemo(() => {
    if (viaje && origen && destino) {
      const partes: Trazo[] = viaje.tramos.map((t) => ({ puntos: [t.sube, t.baja], color: t.linea.color, punteado: true }));
      const fondo: Trazo[] = viaje.tramos.map((t) => ({ puntos: t.linea.recorrido, color: t.linea.color }));
      return [...fondo, { puntos: [origen, partes[0].puntos[0]], color: '#555555', punteado: true }, { puntos: [partes[partes.length - 1].puntos[1], destino], color: '#555555', punteado: true }];
    }
    return lineas.filter((l) => !vista || l.id === vista).map((l) => ({ puntos: l.recorrido, color: l.color }));
  }, [lineas, vista, viaje, origen, destino]);

  const marcas: Marca[] = useMemo(() => {
    const m: Marca[] = [];
    if (origen) m.push({ punto: origen, texto: 'Sales de aquí', color: '#2563eb' });
    if (destino) m.push({ punto: destino, texto: 'Vas aquí', color: '#dc2626' });
    viaje?.tramos.forEach((t) => m.push({ punto: t.sube, texto: `Sube a ${t.linea.nombre}`, color: t.linea.color }, { punto: t.baja, texto: 'Baja aquí', color: t.linea.color }));
    return m;
  }, [origen, destino, viaje]);

  const encuadre = useMemo(() => {
    if (origen && destino) return [origen, destino, ...(viaje?.tramos.flatMap((t) => [t.sube, t.baja]) ?? [])];
    if (destino) return [destino];
    const todos = lineas.filter((l) => !vista || l.id === vista).flatMap((l) => l.recorrido);
    return todos.length ? todos : undefined;
  }, [lineas, vista, origen, destino, viaje]);

  function tocar(p: Coordenada) {
    setElegido(0);
    setAviso('');
    if (marcando === 'origen') {
      aMano.current = true;
      setOrigen(p);
      setMarcando('destino');
    } else {
      setDestino(p);
      setTexto('');
    }
  }

  function limpiar() {
    setDestino(undefined);
    setTexto('');
    setMarcando('destino');
  }

  async function miUbicacion() {
    setAviso('');
    try {
      const u = await pedirUbicacion();
      aMano.current = false;
      setOrigen([u.lat, u.lng]);
      setElegido(0);
      setMarcando('destino');
    } catch {
      setMarcando('origen');
      setAviso('No pudimos ubicarte. Toca en el mapa desde dónde sales.');
    }
  }

  const pista = marcando === 'origen' ? 'Toca el mapa: ¿de dónde sales?' : !destino ? 'Toca el mapa donde quieres ir' : '';

  return (
    <div className="fixed inset-x-0 top-16 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 lg:bottom-0">
      <MapaLineas trazos={trazos} marcas={marcas} alTocar={tocar} encuadre={encuadre} clase="absolute inset-0 z-0" margen={{ arriba: 150, abajo: 230 }} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto max-w-xl space-y-2 p-3">
        <div className="tarjeta pointer-events-auto divide-y divide-arena-200 px-3 shadow-lg">
          <div className="flex items-center gap-2 py-1.5">
            <span className="h-3 w-3 shrink-0 rounded-full bg-[#2563eb]" />
            <button type="button" onClick={() => setMarcando('origen')} className="flex-1 py-1.5 text-left text-sm">
              <span className="text-neutral-500">Sales de </span><span className="font-semibold">{marcando === 'origen' ? 'toca el mapa' : origen ? 'tu punto' : 'sin marcar'}</span>
            </button>
            <button type="button" onClick={miUbicacion} aria-label="Usar mi ubicación" className="rounded-full p-2 text-vino-700"><LocateFixed className="h-5 w-5" aria-hidden="true" /></button>
          </div>
          <div className="flex items-center gap-2 py-1.5">
            <MapPin className="h-4 w-4 shrink-0 -mx-0.5 text-[#dc2626]" aria-hidden="true" />
            <input
              list="lugares" value={texto} placeholder="¿A dónde vas?" aria-label="Destino" className="min-w-0 flex-1 bg-transparent py-1.5 text-base font-semibold outline-none placeholder:font-normal"
              onChange={(e) => { setTexto(e.target.value); const l = lugares.find((x) => x.nombre === e.target.value); if (l) { setDestino(l.punto); setMarcando('destino'); setElegido(0); } }}
            />
            {(destino || texto) && <button type="button" onClick={limpiar} aria-label="Borrar destino" className="rounded-full p-2"><X className="h-5 w-5" aria-hidden="true" /></button>}
          </div>
          <datalist id="lugares">{lugares.map((l, i) => <option key={i} value={l.nombre} />)}</datalist>
        </div>
        {(aviso || pista) && <p role="status" className="mx-auto w-fit rounded-full bg-black/75 px-4 py-1.5 text-center text-xs font-semibold text-white">{aviso || pista}</p>}
      </div>

      {/* Hoja inferior, como en las apps de transporte. */}
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto max-h-[38%] max-w-xl overflow-y-auto rounded-t-3xl border border-arena-200 bg-white p-4 pb-8 shadow-[0_-8px_24px_rgb(0_0_0/0.15)] lg:mb-4 lg:rounded-3xl lg:pb-4">
        {origen && destino ? (
          <section aria-live="polite" className="space-y-2">
            {viajes.length === 0 && <p className="text-sm">No hay una línea registrada que te acerque (a menos de 700 m). Prueba un taxi o marca otro punto.</p>}
            {viajes.map((v, n) => (
              <button key={v.tramos.map((t) => t.linea.id).join()} type="button" onClick={() => setElegido(n)} aria-pressed={n === elegido} className={`block w-full rounded-2xl border-2 p-3 text-left ${n === elegido ? 'border-vino-600' : 'border-arena-200'}`}>
                <span className="flex flex-wrap items-center gap-2">
                  {v.tramos.map((t, i) => (
                    <span key={t.linea.id} className="flex items-center gap-2">
                      {i > 0 && <span className="text-neutral-400">+</span>}
                      <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-white" style={{ background: t.linea.color }}><Bus className="h-4 w-4" aria-hidden="true" /> {t.linea.nombre}</span>
                    </span>
                  ))}
                </span>
                <span className="mt-2 flex items-center gap-1 text-sm text-neutral-600">
                  <Footprints className="h-4 w-4 shrink-0" aria-hidden="true" /> Caminas {metros(v.caminata)} · en combi {metros(v.total - v.caminata)}
                  {v.tramos.some((t) => t.linea.pasaje) && ` · ${v.tramos.map((t) => t.linea.pasaje ?? '?').join(' + ')}`}
                </span>
              </button>
            ))}
          </section>
        ) : (
          <section>
            <h1 className="text-base font-semibold">Líneas de combi</h1>
            {lineas.length === 0 && <p className="mt-1 text-sm text-neutral-600">Todavía no hay líneas registradas.</p>}
            <ul className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {lineas.map((l) => (
                <li key={l.id} className="shrink-0">
                  <button type="button" aria-pressed={vista === l.id} onClick={() => setVista(vista === l.id ? undefined : l.id)} className={`rounded-2xl border-2 p-3 text-left ${vista === l.id ? 'border-vino-600' : 'border-arena-200'}`}>
                    <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-white" style={{ background: l.color }}><Bus className="h-4 w-4" aria-hidden="true" /> {l.nombre}</span>
                    <span className="mt-1 block text-xs text-neutral-500">{[l.pasaje, l.horario, l.idaYVuelta ? 'ida y vuelta' : 'solo ida'].filter(Boolean).join(' · ')}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
