'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Gift, Play, X } from 'lucide-react';
import { apiJugador, hayJugador } from '@/lib/jugador';
import { Confeti } from './Confeti';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export interface Premio { id: string; titulo: string; negocio: string; condiciones: string; venceEl: string | null; quedan: number }
interface Pregunta { enunciado: string; opciones: string[]; fotos?: string[] | null; imagen?: string | null; credito?: string | null; video?: string | null }

async function enviar<T>(ruta: string, cuerpo?: unknown): Promise<T> {
  const r = await fetch(`${API_URL}${ruta}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo ?? {}) });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error([datos.message].flat()[0] ?? 'No se pudo');
  return datos as T;
}

const foto = (f: string) => (f.startsWith('/') ? f : `${API_URL}/fotos/${f}`);

function Video({ url }: { url: string }) {
  const youtube = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/.exec(url)?.[1];
  return youtube
    ? <iframe src={`https://www.youtube-nocookie.com/embed/${youtube}`} title="Video de la pregunta" allow="encrypted-media; picture-in-picture" allowFullScreen className="aspect-video w-full" />
    : <video src={url} controls playsInline preload="metadata" className="aspect-video w-full bg-black" />;
}

export function Juego({ premios }: { premios: Premio[] }) {
  const [partida, setPartida] = useState<{ id: string; preguntas: Pregunta[] }>();
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<number>();
  const [correcta, setCorrecta] = useState<number>();
  const [puntos, setPuntos] = useState(0);
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState('');
  const [sumados, setSumados] = useState<string>('');

  async function empezar() {
    setAviso('');
    try {
      setPartida(await enviar('/trivia/partidas'));
      setI(0); setPuntos(0); setElegida(undefined); setCorrecta(undefined); setCodigo(''); setSumados('');
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  async function responder(opcion: number) {
    setElegida(opcion);
    setAviso('');
    try {
      const r = await enviar<{ correcta: number }>(`/trivia/partidas/${partida!.id}/responder`, { numero: i, opcion });
      setCorrecta(r.correcta);
      if (r.correcta === opcion) setPuntos((p) => p + 1);
    } catch (e) {
      setAviso((e as Error).message);
      setElegida(undefined);
    }
  }

  async function sumar() {
    setAviso('');
    try {
      const r = await apiJugador<{ ganados: number; saldo: number }>(`/trivia/partidas/${partida!.id}/puntos`, {});
      setSumados(r.ganados ? `+${r.ganados} puntos. Tienes ${r.saldo}.` : 'Ya sumaste lo máximo de hoy; vuelve mañana.');
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  async function reclamar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setAviso('');
    try {
      const r = await enviar<{ codigo: string }>(`/trivia/partidas/${partida!.id}/premio`, { whatsapp: f.get('whatsapp'), premioId: f.get('premioId'), aceptaContacto: f.get('acepta') === 'on' });
      setCodigo(r.codigo);
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  if (!partida) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={empezar} className="portada flex w-full flex-col items-center gap-3 rounded-3xl p-10 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20"><Play className="h-7 w-7" aria-hidden="true" /></span>
          <span className="text-xl font-semibold">Jugar</span>
          <span className="text-sm">5 preguntas con fotos de Moquegua</span>
        </button>
        {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
        <ListaPremios premios={premios} />
      </div>
    );
  }

  const { preguntas } = partida;
  if (i === preguntas.length) {
    const gano = puntos === preguntas.length && preguntas.length === 5;
    return (
      <div className="tarjeta space-y-4 p-6 text-center">
        {puntos >= 4 && <Confeti />}
        <p className="acierto font-display text-6xl font-semibold text-vino-900">{puntos} / {preguntas.length}</p>
        <p className="text-neutral-600">{gano ? '¡Conoces Moquegua!' : premios.length ? 'Acierta las 5 para ganar un premio.' : 'Vuelve a intentarlo.'}</p>
        {codigo ? (
          <div className="rounded-2xl bg-sol-300/30 p-4">
            <p className="text-sm font-semibold">Tu código de premio</p>
            <p className="font-display text-3xl font-semibold tracking-widest">{codigo}</p>
            <p className="text-sm">Haz una captura y muéstrala en el negocio.</p>
          </div>
        ) : gano && premios.length > 0 ? (
          <form onSubmit={reclamar} className="space-y-3 text-left">
            <select name="premioId" aria-label="Premio" className="campo">{premios.map((p) => <option key={p.id} value={p.id}>{p.titulo} — {p.negocio}</option>)}</select>
            <input name="whatsapp" type="tel" required pattern="9[0-9]{8}" placeholder="Tu WhatsApp (9 dígitos)" aria-label="WhatsApp" className="campo" />
            <label className="flex gap-2 text-sm"><input type="checkbox" name="acepta" required /> Autorizo guardar mi número para entregar el premio.</label>
            <button className="boton w-full"><Gift className="h-4 w-4" aria-hidden="true" /> Reclamar premio</button>
          </form>
        ) : null}
        {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
        {sumados ? <p role="status" className="text-sm font-semibold">{sumados}</p> : hayJugador() ? (
          <button type="button" onClick={sumar} className="boton w-full">Sumar mis puntos</button>
        ) : <Link href="/puntos" className="block text-sm font-semibold text-vino-700">Crea tu cuenta para juntar puntos</Link>}
        <button type="button" onClick={empezar} className="boton-suave w-full">Jugar otra vez</button>
      </div>
    );
  }

  const p = preguntas[i];
  return (
    <div className="tarjeta overflow-hidden">
      {p.video ? <Video key={p.video} url={p.video} /> : p.imagen ? (
        <figure className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto(p.imagen)} alt="Foto de la pregunta" className="aspect-[4/3] w-full object-cover" />
        </figure>
      ) : null}
      <div className="p-5">
        <div className="flex gap-1" aria-hidden="true">{preguntas.map((_, n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= i ? 'bg-vino-700' : 'bg-arena-200'}`} />)}</div>
        <p className="rotulo mt-4">Pregunta {i + 1} de {preguntas.length}</p>
        <h2 className="mt-1 text-xl font-semibold">{p.enunciado}</h2>
        <div className={p.fotos ? 'mt-4 grid grid-cols-2 gap-2' : 'mt-4 space-y-2'}>
          {p.opciones.map((texto, n) => {
            const respondida = correcta !== undefined;
            const esta = respondida && n === correcta ? 'acierto' : respondida && n === elegida ? 'fallo' : '';
            const borde = !respondida ? (n === elegida ? 'border-vino-600' : 'border-arena-200') : esta === 'acierto' ? 'border-olivo-600 bg-olivo-600/15' : esta === 'fallo' ? 'border-red-600 bg-red-50' : 'border-arena-200 opacity-50';
            return (
              <button
                key={`${i}-${n}`}
                type="button"
                disabled={elegida !== undefined}
                onClick={() => responder(n)}
                aria-label={p.fotos ? texto : undefined}
                className={`relative transition active:scale-95 ${borde} ${esta} ${p.fotos ? 'overflow-hidden rounded-2xl border-4' : 'flex w-full items-center gap-3 rounded-2xl border p-3 text-left font-medium'}`}
              >
                {p.fotos ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={foto(p.fotos[n])} alt="" className="aspect-square w-full object-cover" />
                ) : (
                  <>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-vino-50 font-bold text-vino-700">{'ABCD'[n]}</span>
                    <span className="flex-1">{texto}</span>
                  </>
                )}
                {(esta === 'acierto' || esta === 'fallo') && (
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${esta === 'acierto' ? 'bg-[#0f7a4c]' : 'bg-[#c62828]'} ${p.fotos ? 'absolute top-2 right-2' : ''}`}>
                    {esta === 'acierto' ? <Check className="h-5 w-5" aria-label="Correcta" /> : <X className="h-5 w-5" aria-label="Incorrecta" />}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {correcta !== undefined && elegida === correcta && <Confeti key={i} />}
        {aviso && <p role="alert" className="mt-3 text-sm text-red-700">{aviso}</p>}
        {correcta !== undefined && (
          <button type="button" onClick={() => { setI(i + 1); setElegida(undefined); setCorrecta(undefined); }} className="boton mt-4 w-full">Siguiente</button>
        )}
      </div>
    </div>
  );
}

function ListaPremios({ premios }: { premios: Premio[] }) {
  if (!premios.length) return <p className="tarjeta p-4 text-sm text-neutral-600">¿Tienes un negocio? Puedes auspiciar un premio: escríbenos.</p>;
  return (
    <section>
      <h2 className="text-lg font-semibold">Premios en juego</h2>
      <ul className="mt-2 space-y-2">
        {premios.map((p) => (
          <li key={p.id} className="tarjeta flex gap-3 p-4">
            <span className="insignia h-11 w-11"><Gift className="h-5 w-5" aria-hidden="true" /></span>
            <span>
              <span className="block text-sm font-semibold">{p.titulo}</span>
              <span className="block text-xs font-medium text-sol-500">{p.negocio} · quedan {p.quedan}</span>
              <span className="block text-xs text-neutral-500">{p.condiciones}{p.venceEl ? ` Hasta el ${p.venceEl}.` : ''}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
