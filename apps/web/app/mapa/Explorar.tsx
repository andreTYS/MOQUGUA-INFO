'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, LocateFixed, MessageCircle, Navigation, Phone, Search } from 'lucide-react';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL, estaAbierto, normalizar, subcategoriasDeBusqueda, type Horario } from '@moqugua/shared';
import { BotonWhatsapp } from '@/components/BotonWhatsapp';
import { EstadoHorario } from '@/components/EstadoHorario';
import { Icono, colorCategoria } from '@/components/Icono';
import { MapaNumerado } from '@/components/MapaNumerado';
import { RutaGoogle, type Posicion } from '@/components/RutaGoogle';

export interface Lugar {
  id: string;
  nombre: string;
  categoria: string;
  subcategoria?: string | null;
  distrito: string;
  direccion?: string | null;
  lat: number;
  lng: number;
  whatsapp?: string;
  telefono?: string;
  sello?: boolean;
  horario?: Horario | null;
}

const DISTRITOS = TAXONOMIA_TERRITORIAL.flatMap((p) => p.distritos);
const SUBCATEGORIAS = CATEGORIAS_PRINCIPALES.flatMap((c) => c.subcategorias);
const nombreDe = (l: Lugar) => SUBCATEGORIAS.find((s) => s.slug === l.subcategoria)?.nombre ?? CATEGORIAS_PRINCIPALES.find((c) => c.slug === l.categoria)?.nombre ?? '';

function km(a: Posicion, b: Posicion) {
  const r = Math.PI / 180;
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  return 6371 * Math.hypot(x, (b.lat - a.lat) * r);
}
const distancia = (k: number) => (k < 1 ? `${Math.round(k * 100) * 10} m` : `${k.toFixed(1)} km`);

export function Explorar({ lugares, clave, inicial }: { lugares: Lugar[]; clave?: string; inicial: { q?: string; categoria?: string } }) {
  const [q, setQ] = useState(inicial.q ?? '');
  const [categoria, setCategoria] = useState(inicial.categoria ?? '');
  const [distrito, setDistrito] = useState('');
  const [abiertos, setAbiertos] = useState(false);
  const [yo, setYo] = useState<Posicion>();
  const [aviso, setAviso] = useState('');
  const [elegido, setElegido] = useState<string>();
  const [ruta, setRuta] = useState(false);
  const [cuantos, setCuantos] = useState(20);

  const filtrados = useMemo(() => {
    const texto = normalizar(q);
    const subs = texto ? subcategoriasDeBusqueda(q) : [];
    const lista = lugares.filter(
      (l) =>
        (!categoria || l.categoria === categoria) &&
        (!distrito || l.distrito === distrito) &&
        (!abiertos || (l.horario && estaAbierto(l.horario))) &&
        (!texto || normalizar(`${l.nombre} ${nombreDe(l)} ${l.direccion ?? ''}`).includes(texto) || (!!l.subcategoria && subs.includes(l.subcategoria))),
    );
    // Con ubicación, primero lo más cercano; sin ella, primero lo verificado y con contacto.
    const peso = (l: Lugar) => (l.sello ? 8 : 0) + (l.whatsapp ? 4 : 0) + (l.telefono ? 2 : 0) + (l.distrito === 'moquegua' || l.distrito === 'ilo' ? 1 : 0);
    return yo ? lista.sort((a, b) => km(yo, a) - km(yo, b)) : lista.sort((a, b) => peso(b) - peso(a));
  }, [lugares, q, categoria, distrito, abiertos, yo]);

  const visibles = useMemo(() => filtrados.slice(0, cuantos), [filtrados, cuantos]);
  const actual = visibles.find((l) => l.id === elegido);

  useEffect(() => {
    setCuantos(20);
    setElegido(undefined);
    setRuta(false);
  }, [q, categoria, distrito, abiertos]);

  const elegir = useCallback((id: string) => {
    setElegido(id);
    setRuta(false);
  }, []);

  function ubicar() {
    setAviso('Ubicándote…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setYo({ lat: coords.latitude, lng: coords.longitude });
        setAviso('');
      },
      () => setAviso('No pudimos ubicarte. Revisa los permisos del navegador.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const chip = (activo: boolean) => `flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium ${activo ? 'bg-vino-700 text-white' : 'border border-arena-200 bg-white'}`;
  const ficha = actual && (
    <div className="tarjeta space-y-3 p-4" aria-live="polite">
      <button type="button" onClick={() => setElegido(undefined)} className="flex items-center gap-1 text-sm font-semibold text-vino-700"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver a la lista</button>
      <div>
        <EstadoHorario horario={actual.horario} />
        <h2 className="text-xl font-semibold text-vino-900">{actual.nombre}</h2>
        <p className="text-sm text-neutral-600">
          {nombreDe(actual)} · {actual.direccion ? `${actual.direccion}, ` : ''}{DISTRITOS.find((d) => d.slug === actual.distrito)?.nombre}
          {yo && ` · a ${distancia(km(yo, actual))} en línea recta`}
        </p>
      </div>
      {actual.whatsapp && <BotonWhatsapp proveedorId={actual.id} whatsapp={actual.whatsapp} />}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setRuta(true)} className="boton"><Navigation className="h-4 w-4" aria-hidden="true" /> Cómo llegar</button>
        {actual.telefono ? <a href={`tel:${actual.telefono}`} className="boton-suave"><Phone className="h-4 w-4" aria-hidden="true" /> Llamar</a> : <Link href={`/proveedores/${actual.id}`} className="boton-suave">Ver ficha</Link>}
      </div>
      {actual.telefono && <Link href={`/proveedores/${actual.id}`} className="block text-center text-sm font-semibold text-vino-700">Ver ficha completa</Link>}
      {ruta && <RutaGoogle key={actual.id} destino={actual} nombre={actual.nombre} clave={clave} origen={yo} alUbicar={setYo} />}
    </div>
  );

  return (
    <main className="contenedor py-4 lg:py-6">
      <h1 className="sr-only">Buscar en el mapa</h1>
      <div className="flex gap-2">
        <label className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="¿Qué buscas?" aria-label="Buscar" className="campo !pl-9" />
        </label>
        <select value={distrito} onChange={(e) => setDistrito(e.target.value)} aria-label="Distrito" className="campo !w-32 sm:!w-48">
          <option value="">Región</option>
          {TAXONOMIA_TERRITORIAL.map((p) => <optgroup key={p.slug} label={p.nombre}>{p.distritos.map((d) => <option key={d.slug} value={d.slug}>{d.nombre}</option>)}</optgroup>)}
        </select>
      </div>
      <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        <button type="button" onClick={ubicar} aria-pressed={!!yo} className={chip(!!yo)}><LocateFixed className="h-4 w-4" aria-hidden="true" /> Cerca de mí</button>
        <button type="button" onClick={() => setAbiertos(!abiertos)} aria-pressed={abiertos} className={chip(abiertos)}>Abierto ahora</button>
        {CATEGORIAS_PRINCIPALES.map((c) => (
          <button key={c.slug} type="button" style={categoria === c.slug ? { ...colorCategoria(c.slug), background: 'var(--cat)' } : colorCategoria(c.slug)} onClick={() => setCategoria(categoria === c.slug ? '' : c.slug)} aria-pressed={categoria === c.slug} className={chip(categoria === c.slug)}>
            <span className={categoria === c.slug ? '' : 'text-(--cat)'}><Icono nombre={c.slug} className="h-4 w-4" /></span> {c.nombre.split(' ')[0]}
          </button>
        ))}
      </div>
      {aviso && <p role="status" className="mt-2 text-sm">{aviso}</p>}

      <div className="mt-3 grid gap-4 lg:grid-cols-[400px_1fr]">
        <div className="order-1 h-[38vh] min-h-64 lg:order-2 lg:sticky lg:top-24 lg:h-[72vh]">
          <MapaNumerado pines={visibles} elegido={elegido} yo={yo} alElegir={elegir} />
        </div>
        <div className="order-2 min-w-0 lg:order-1">
          {ficha || (
            <>
              <p className="text-sm text-neutral-600">
                {filtrados.length} {filtrados.length === 1 ? 'lugar' : 'lugares'}{yo ? ', del más cercano al más lejano' : ''} · <Link href="/directorio" className="font-semibold text-vino-700">ver directorio completo</Link>
              </p>
              <ol className="mt-2 space-y-2">
                {visibles.map((l, i) => (
                  <li key={l.id}>
                    <button type="button" onClick={() => elegir(l.id)} className="tarjeta-enlace flex w-full items-start gap-3 p-3 text-left">
                      <span style={colorCategoria(l.categoria)} className="insignia-cat relative h-11 w-11">
                        <Icono nombre={l.categoria} className="h-5 w-5" />
                        <span className="absolute -top-1.5 -left-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--superficie) px-1 text-[11px] font-bold text-(--texto) shadow">{i + 1}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5 font-semibold">{l.nombre}{l.sello && <BadgeCheck className="inline h-4 w-4 text-olivo-600" aria-label="Verificado" />}</span>
                        <span className="block text-xs text-neutral-500">{nombreDe(l)} · {DISTRITOS.find((d) => d.slug === l.distrito)?.nombre}{yo && ` · ${distancia(km(yo, l))}`}</span>
                        <EstadoHorario horario={l.horario} />
                      </span>
                      {l.whatsapp && <MessageCircle className="h-4 w-4 shrink-0 text-olivo-600" aria-label="Tiene WhatsApp" />}
                    </button>
                  </li>
                ))}
              </ol>
              {filtrados.length > visibles.length && <button type="button" onClick={() => setCuantos(cuantos + 20)} className="boton-suave mt-3 w-full">Ver más</button>}
              {filtrados.length === 0 && (
                <div className="mt-2 rounded-2xl border border-dashed border-arena-200 p-6 text-center text-sm">
                  <p className="font-semibold">Todavía no hay negocios así en el mapa</p>
                  <Link href="/ofrecer" className="boton mt-3">Publica el tuyo</Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
