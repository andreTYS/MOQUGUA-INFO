'use client';

import { useState } from 'react';
import type { PremioAzar } from '@moqugua/shared';
import { apiJugador } from '@/lib/jugador';
import { Confeti } from '../trivia/Confeti';

const COLORES = ['var(--color-vino-700)', 'var(--color-sol-500)', 'var(--color-olivo-600)', 'var(--color-vino-600)'];

export function Ruleta({ premios, quedan, alJugar }: { premios: PremioAzar[]; quedan: number; alJugar: () => void }) {
  const [giro, setGiro] = useState(0);
  const [girando, setGirando] = useState(false);
  const [resultado, setResultado] = useState<{ texto: string; puntos: number }>();
  const [aviso, setAviso] = useState('');
  const paso = 360 / premios.length;
  const fondo = `conic-gradient(${premios.map((_, n) => `${COLORES[n % 4]} ${n * paso}deg ${(n + 1) * paso}deg`).join(', ')})`;

  async function girar() {
    setAviso('');
    setResultado(undefined);
    setGirando(true);
    try {
      const r = await apiJugador<{ indice: number; texto: string; puntos: number }>('/jugadores/ruleta', {});
      // La flecha está arriba: se gira hasta dejar ahí el centro del sector ganado.
      setGiro((g) => g - (g % 360) + 360 * 5 + 360 - (r.indice + 0.5) * paso);
      setTimeout(() => { setResultado(r); setGirando(false); alJugar(); }, 3100);
    } catch (e) {
      setAviso((e as Error).message);
      setGirando(false);
    }
  }

  return (
    <div className="tarjeta space-y-4 p-5 text-center">
      <div className="relative mx-auto h-52 w-52 sm:h-64 sm:w-64">
        <span className="absolute -top-1 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-neutral-900" aria-hidden="true" />
        <div className="h-full w-full rounded-full border-8 border-arena-100 shadow-xl transition-transform duration-[3s] ease-out motion-reduce:transition-none" style={{ background: fondo, transform: `rotate(${giro}deg)` }} aria-hidden="true">
          {premios.map((p, n) => (
            <span key={n} className="absolute inset-0 flex justify-center pt-5 text-[11px] font-bold text-white drop-shadow" style={{ transform: `rotate(${(n + 0.5) * paso}deg)` }}>
              <span className="max-w-20 leading-tight">{p.texto}</span>
            </span>
          ))}
        </div>
      </div>
      {resultado && <p role="status" className="acierto text-xl font-semibold">{resultado.puntos > 0 ? `¡Ganaste ${resultado.puntos} puntos!` : resultado.texto}</p>}
      {resultado && resultado.puntos > 0 && <Confeti />}
      {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
      <button type="button" onClick={girar} disabled={girando || quedan < 1} className="boton w-full">{quedan < 1 ? 'Vuelve mañana' : girando ? 'Girando…' : 'Girar la ruleta'}</button>
    </div>
  );
}
