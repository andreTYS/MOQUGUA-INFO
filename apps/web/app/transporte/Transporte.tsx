'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bus, Footprints, LocateFixed, X } from 'lucide-react';
import { comoLlegar, type Coordenada, type LineaTransporte } from '@moqugua/shared';
import { MapaLineas, type Marca, type Trazo } from '@/components/MapaLineas';
import { pedirUbicacion, ubicacionGuardada } from '@/lib/ubicacion';

export interface Lugar { nombre: string; punto: Coordenada }
const metros = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);

export function Transporte({ lineas, lugares, destinoInicial }: { lineas: LineaTransporte[]; lugares: Lugar[]; destinoInicial?: Coordenada }) {
  const [origen, setOrigen] = useState<Coordenada>();
  const [destino, setDestino] = useState<Coordenada | undefined>(destinoInicial);
  const [marcando, setMarcando] = useState<'origen' | 'destino'>(destinoInicial ? 'origen' : 'destino');
  const [elegido, setElegido] = useState(0);
  const [vista, setVista] = useState<string>();
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const u = ubicacionGuardada();
    if (u) setOrigen([u.lat, u.lng]);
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
    if (marcando === 'origen') {
      setOrigen(p);
      setMarcando('destino');
    } else setDestino(p);
  }

  async function miUbicacion() {
    setAviso('');
    try {
      const u = await pedirUbicacion();
      setOrigen([u.lat, u.lng]);
      setElegido(0);
      setMarcando('destino');
    } catch {
      setAviso('No pudimos ubicarte. Toca «Salgo de» y marca el punto en el mapa.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="tarjeta space-y-3 p-4">
        <div className="grid grid-cols-2 gap-2">
          {(['origen', 'destino'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={marcando === k} onClick={() => setMarcando(k)} className={`rounded-2xl border-2 p-3 text-left text-sm ${marcando === k ? 'border-vino-600' : 'border-arena-200'}`}>
              <span className="block font-semibold">{k === 'origen' ? 'Salgo de' : 'Voy a'}</span>
              <span className="text-xs text-neutral-500">{(k === 'origen' ? origen : destino) ? 'Punto marcado' : 'Toca el mapa'}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={miUbicacion} className="boton-suave flex-1"><LocateFixed className="h-4 w-4" aria-hidden="true" /> Mi ubicación</button>
          {(origen || destino) && <button type="button" onClick={() => { setOrigen(undefined); setDestino(undefined); setMarcando('origen'); }} className="boton-suave"><X className="h-4 w-4" aria-hidden="true" /> Limpiar</button>}
        </div>
        <input
          list="lugares" placeholder="O escribe un negocio de destino" aria-label="Destino por nombre" className="campo"
          onChange={(e) => { const l = lugares.find((x) => x.nombre === e.target.value); if (l) { setDestino(l.punto); setElegido(0); } }}
        />
        <datalist id="lugares">{lugares.map((l, i) => <option key={i} value={l.nombre} />)}</datalist>
        {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
      </div>

      <MapaLineas trazos={trazos} marcas={marcas} alTocar={tocar} encuadre={encuadre} />

      {origen && destino && (
        <section aria-live="polite" className="space-y-2">
          {viajes.length === 0 && <p className="tarjeta p-4 text-sm">No hay una línea registrada que te acerque (a menos de 700 m). Prueba un taxi o marca otro punto.</p>}
          {viajes.map((v, n) => (
            <button key={v.tramos.map((t) => t.linea.id).join()} type="button" onClick={() => setElegido(n)} className={`tarjeta block w-full p-4 text-left ${n === elegido ? '!border-vino-600' : ''}`}>
              <span className="flex flex-wrap items-center gap-2">
                {v.tramos.map((t, i) => (
                  <span key={t.linea.id} className="flex items-center gap-2">
                    {i > 0 && <span className="text-neutral-400">+</span>}
                    <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-white" style={{ background: t.linea.color }}><Bus className="h-4 w-4" aria-hidden="true" /> {t.linea.nombre}</span>
                  </span>
                ))}
              </span>
              <span className="mt-2 flex items-center gap-1 text-sm text-neutral-600">
                <Footprints className="h-4 w-4" aria-hidden="true" /> Caminas {metros(v.caminata)} · recorrido {metros(v.total - v.caminata)}
                {v.tramos.some((t) => t.linea.pasaje) && ` · ${v.tramos.map((t) => t.linea.pasaje ?? '?').join(' + ')}`}
              </span>
            </button>
          ))}
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold">Líneas</h2>
        {lineas.length === 0 && <p className="tarjeta mt-2 p-4 text-sm">Todavía no hay líneas registradas.</p>}
        <ul className="mt-2 space-y-2">
          {lineas.map((l) => (
            <li key={l.id}>
              <button type="button" aria-pressed={vista === l.id} onClick={() => { setVista(vista === l.id ? undefined : l.id); setOrigen(undefined); setDestino(undefined); setMarcando('destino'); }} className={`tarjeta flex w-full items-center gap-3 p-3 text-left ${vista === l.id ? '!border-vino-600' : ''}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white" style={{ background: l.color }}><Bus className="h-5 w-5" aria-hidden="true" /></span>
                <span>
                  <span className="block text-sm font-semibold">{l.nombre}</span>
                  <span className="block text-xs text-neutral-500">{[l.pasaje, l.horario, l.idaYVuelta ? 'ida y vuelta' : 'solo ida'].filter(Boolean).join(' · ')}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
