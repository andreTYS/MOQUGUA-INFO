'use client';

import { useState } from 'react';
import { Images, HelpCircle } from 'lucide-react';
import { Juego, type Premio } from './Juego';
import { Memoria } from './Memoria';

export function Juegos({ premios }: { premios: Premio[] }) {
  const [juego, setJuego] = useState<'trivia' | 'memoria'>('trivia');
  return (
    <>
      <div className="tarjeta mb-4 grid grid-cols-2 gap-1 p-1" role="tablist" aria-label="Juegos">
        {([['trivia', 'Trivia', HelpCircle], ['memoria', 'Memoria', Images]] as const).map(([id, texto, Dibujo]) => (
          <button key={id} type="button" role="tab" aria-selected={juego === id} onClick={() => setJuego(id)} className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold ${juego === id ? 'bg-vino-700 text-white' : ''}`}>
            <Dibujo className="h-5 w-5" aria-hidden="true" /> {texto}
          </button>
        ))}
      </div>
      {/* Se ocultan en vez de desmontarse para no perder la partida al cambiar. */}
      <div hidden={juego !== 'trivia'}><Juego premios={premios} /></div>
      <div hidden={juego !== 'memoria'}><Memoria /></div>
    </>
  );
}
