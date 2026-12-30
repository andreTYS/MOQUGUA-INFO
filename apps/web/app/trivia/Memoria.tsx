'use client';

import { useEffect, useState } from 'react';
import { Mountain, RotateCcw } from 'lucide-react';
import { Confeti } from './Confeti';

const FOTOS = [
  ['pileta', 'Pileta de la Plaza de Armas'],
  ['puente', 'Puente colgante'],
  ['cupula', 'Cúpula de la iglesia'],
  ['mirador', 'La ciudad desde el mirador'],
  ['fachada', 'Fachada de piedra'],
  ['barrios', 'Barrios de Moquegua'],
];

const repartir = () =>
  FOTOS.flatMap(([id]) => [id, id])
    .map((id) => ({ id, orden: Math.random() }))
    .sort((a, b) => a.orden - b.orden)
    .map((c) => c.id);

export function Memoria() {
  const [cartas, setCartas] = useState<string[]>([]);
  const [abiertas, setAbiertas] = useState<number[]>([]);
  const [halladas, setHalladas] = useState<string[]>([]);
  const [jugadas, setJugadas] = useState(0);
  const [segundos, setSegundos] = useState(0);
  const fin = halladas.length === FOTOS.length;

  function empezar() {
    setCartas(repartir());
    setAbiertas([]);
    setHalladas([]);
    setJugadas(0);
    setSegundos(0);
  }

  useEffect(() => {
    if (!cartas.length || fin) return;
    const reloj = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(reloj);
  }, [cartas, fin]);

  // Dos cartas distintas se muestran un momento y se vuelven a tapar.
  useEffect(() => {
    if (abiertas.length !== 2) return;
    const espera = setTimeout(() => setAbiertas([]), 900);
    return () => clearTimeout(espera);
  }, [abiertas]);

  function tocar(n: number) {
    if (abiertas.length === 2 || abiertas.includes(n) || halladas.includes(cartas[n])) return;
    if (abiertas.length === 1) {
      setJugadas((j) => j + 1);
      if (cartas[abiertas[0]] === cartas[n]) {
        setHalladas((h) => [...h, cartas[n]]);
        setAbiertas([]);
        return;
      }
    }
    setAbiertas((a) => [...a, n]);
  }

  if (!cartas.length) {
    return (
      <button type="button" onClick={empezar} className="portada flex w-full flex-col items-center gap-3 rounded-3xl p-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20"><Mountain className="h-7 w-7" aria-hidden="true" /></span>
        <span className="text-xl font-semibold">Jugar Memoria</span>
        <span className="text-sm">Encuentra las parejas de fotos de Moquegua</span>
      </button>
    );
  }

  return (
    <div className="space-y-3">
      {fin && <Confeti />}
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>{halladas.length} de {FOTOS.length} parejas</span>
        <span className="text-neutral-500">{jugadas} jugadas · {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, '0')}</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {cartas.map((id, n) => {
          const visible = abiertas.includes(n) || halladas.includes(id);
          return (
            <button key={n} type="button" onClick={() => tocar(n)} aria-label={visible ? FOTOS.find((f) => f[0] === id)![1] : `Carta ${n + 1}, tapada`} className="carta aspect-square">
              <span className={`carta-giro ${visible ? 'volteada' : ''}`}>
                <span className="carta-cara portada flex items-center justify-center"><Mountain className="h-8 w-8" aria-hidden="true" /></span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/juegos/${id}.webp`} alt="" className="carta-cara carta-dorso object-cover" />
              </span>
            </button>
          );
        })}
      </div>
      {fin && <p role="status" className="tarjeta p-4 text-center font-semibold">¡Completado en {jugadas} jugadas!</p>}
      <button type="button" onClick={empezar} className="boton-suave w-full"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Empezar de nuevo</button>
      <p className="text-[10px] text-neutral-500">Fotos de Wikimedia Commons: Ibrehaut (CC BY-SA 4.0), Dtarazona (CC BY-SA 3.0), MOQUEGUA EVENTOS (CC BY 3.0).</p>
    </div>
  );
}
