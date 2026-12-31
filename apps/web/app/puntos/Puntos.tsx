'use client';

import { useCallback, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Gift, Trophy } from 'lucide-react';
import type { AjustePuntos } from '@moqugua/shared';
import { apiJugador, hayJugador, salirJugador } from '@/lib/jugador';
import { CuentaJugador } from './CuentaJugador';
import { Raspa } from './Raspa';
import { Ruleta } from './Ruleta';

export interface Publico {
  reglas: AjustePuntos;
  ranking: { nombre: string; puntos: number }[];
  cupones: { id: string; titulo: string; negocio: string; descripcion: string; costo: number; venceEl: string | null; quedan: number }[];
}

interface Yo {
  nombre: string;
  saldo: number;
  movimientos: { id: string; puntos: number; detalle: string }[];
  vales: { codigo: string; estado: string; titulo: string; negocio: string }[];
  hoy: { ruleta: number; raspa: number; trivia: number };
  sellos: string[];
  marketing: boolean;
}

const PESTANAS = [['ruleta', 'Ruleta'], ['raspa', 'Raspa'], ['cupones', 'Cupones'], ['ranking', 'Ranking'], ['mio', 'Mi cuenta']] as const;

function Vale({ v }: { v: Yo['vales'][number] }) {
  const [qr, setQr] = useState('');
  return (
    <li className="p-4 text-sm">
      <p className="font-semibold">{v.titulo}</p>
      <p className="text-xs text-neutral-500">{v.negocio}</p>
      {v.estado === 'usado' ? <p className="mt-1 text-xs font-semibold text-neutral-500">Ya usado</p> : (
        <>
          <p className="mt-2 font-display text-2xl font-semibold tracking-widest">{v.codigo}</p>
          {qr
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={qr} alt={`Código QR del cupón ${v.codigo}`} className="mt-2 h-40 w-40 rounded-xl" />
            : <button type="button" onClick={() => QRCode.toDataURL(v.codigo, { width: 320, margin: 1 }).then(setQr)} className="mt-1 font-semibold text-vino-700">Ver QR</button>}
          <p className="mt-1 text-xs text-neutral-500">Muéstralo en el negocio.</p>
        </>
      )}
    </li>
  );
}

export function Puntos({ publico }: { publico: Publico }) {
  const [yo, setYo] = useState<Yo | null>();
  const [pestana, setPestana] = useState<(typeof PESTANAS)[number][0]>('ruleta');
  const [cupones, setCupones] = useState(publico.cupones);
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    if (!hayJugador()) return setYo(null);
    try {
      setYo(await apiJugador<Yo>('/jugadores/yo'));
      setCupones((await apiJugador<Publico>('/puntos')).cupones);
    } catch {
      setYo(null);
    }
  }, []);

  useEffect(() => { void cargar(); }, [cargar]);

  async function canjear(id: string) {
    setAviso('');
    try {
      await apiJugador(`/jugadores/cupones/${id}`, {});
      await cargar();
      setPestana('mio');
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  if (yo === undefined) return <p className="tarjeta p-5 text-sm">Cargando…</p>;
  const { reglas, ranking } = publico;

  return (
    <div className="space-y-4">
      {yo ? (
        <div className="portada flex items-center justify-between gap-4 rounded-3xl p-5">
          <div><p className="text-sm opacity-90">Hola, {yo.nombre?.split(' ')[0]}</p><p className="font-display text-4xl font-semibold">{yo.saldo} <span className="text-lg">puntos</span></p></div>
          <Trophy className="h-10 w-10 opacity-80" aria-hidden="true" />
        </div>
      ) : <CuentaJugador alEntrar={cargar} bienvenida={reglas.registro} />}

      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="tablist" aria-label="Puntos">
        {PESTANAS.filter(([id]) => yo || id === 'cupones' || id === 'ranking').map(([id, texto]) => {
          const activa = pestana === id || (!yo && id === 'cupones' && pestana !== 'ranking');
          return <button key={id} type="button" role="tab" aria-selected={activa} onClick={() => setPestana(id)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${activa ? 'border-vino-700 bg-vino-700 text-white' : 'border-arena-200 bg-(--superficie)'}`}>{texto}</button>;
        })}
      </div>

      {yo && pestana === 'ruleta' && <Ruleta premios={reglas.ruleta} quedan={reglas.girosDia - yo.hoy.ruleta} alJugar={cargar} />}
      {yo && pestana === 'raspa' && <Raspa costo={reglas.raspaCosto} quedan={reglas.raspaDia - yo.hoy.raspa} saldo={yo.saldo} alJugar={cargar} />}

      {(pestana === 'cupones' || (!yo && pestana !== 'ranking')) && (
        <ul className="space-y-2">
          {aviso && <li role="alert" className="text-sm text-red-700">{aviso}</li>}
          {cupones.length === 0 && <li className="tarjeta p-5 text-sm text-neutral-600">Todavía no hay cupones. Pronto habrá premios de negocios de Moquegua.</li>}
          {cupones.map((c) => (
            <li key={c.id} className="tarjeta flex gap-3 p-4">
              <span className="insignia h-11 w-11"><Gift className="h-5 w-5" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{c.titulo}</p>
                <p className="text-xs font-medium text-sol-500">{c.negocio} · quedan {c.quedan}</p>
                <p className="text-xs text-neutral-500">{c.descripcion}{c.venceEl ? ` Hasta el ${c.venceEl}.` : ''}</p>
                <button type="button" disabled={!yo || yo.saldo < c.costo} onClick={() => canjear(c.id)} className="boton mt-2 !py-2">Canjear por {c.costo} puntos</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pestana === 'ranking' && (
        <ol className="tarjeta divide-y divide-arena-200">
          {ranking.length === 0 && <li className="p-4 text-sm text-neutral-600">Este mes todavía no hay puntajes.</li>}
          {ranking.map((r, n) => (
            <li key={n} className="flex items-center gap-3 p-3 text-sm">
              <span className="insignia h-8 w-8 !rounded-xl font-bold">{n + 1}</span>
              <span className="flex-1 font-semibold">{r.nombre}</span>
              <span>{r.puntos} puntos</span>
            </li>
          ))}
        </ol>
      )}

      {yo && pestana === 'mio' && (
        <div className="space-y-4">
          <section>
            <h2 className="rotulo">Mis cupones</h2>
            <ul className="tarjeta mt-2 divide-y divide-arena-200">
              {yo.vales.length === 0 && <li className="p-4 text-sm text-neutral-600">Aún no canjeas ninguno.</li>}
              {yo.vales.map((v) => <Vale key={v.codigo} v={v} />)}
            </ul>
          </section>
          <section>
            <h2 className="rotulo">Pasaporte: {yo.sellos.length} sellos</h2>
            <p className="tarjeta mt-2 p-4 text-sm text-neutral-600">{yo.sellos.length ? yo.sellos.join(' · ') : 'Escanea los códigos QR en los lugares aliados para juntar sellos.'}</p>
          </section>
          <section>
            <h2 className="rotulo">Movimientos</h2>
            <ul className="tarjeta mt-2 divide-y divide-arena-200">
              {yo.movimientos.map((m) => <li key={m.id} className="flex justify-between gap-3 p-3 text-sm"><span>{m.detalle}</span><span className="shrink-0 font-semibold">{m.puntos > 0 ? '+' : ''}{m.puntos}</span></li>)}
            </ul>
          </section>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={yo.marketing} onChange={async (e) => { await apiJugador('/jugadores/marketing', { acepta: e.target.checked }, 'PATCH'); await cargar(); }} /> Recibir ofertas por WhatsApp
          </label>
          <button type="button" onClick={() => { salirJugador(); setYo(null); setPestana('cupones'); }} className="boton-suave w-full">Cerrar sesión</button>
        </div>
      )}
    </div>
  );
}
