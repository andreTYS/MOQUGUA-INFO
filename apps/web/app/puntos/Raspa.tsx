'use client';

import { useEffect, useRef, useState } from 'react';
import { apiJugador } from '@/lib/jugador';
import { Confeti } from '../trivia/Confeti';

export function Raspa({ costo, quedan, saldo, alJugar }: { costo: number; quedan: number; saldo: number; alJugar: () => void }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [premio, setPremio] = useState<{ texto: string; puntos: number }>();
  const [listo, setListo] = useState(false);
  const [aviso, setAviso] = useState('');

  // La capa plateada se dibuja cuando ya hay premio debajo.
  useEffect(() => {
    const c = lienzo.current;
    const g = c?.getContext('2d');
    if (!c || !g || !premio) return;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#a8a29e';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#fff';
    g.font = 'bold 22px sans-serif';
    g.textAlign = 'center';
    g.fillText('Raspa aquí', c.width / 2, c.height / 2 + 8);
  }, [premio]);

  async function comprar() {
    setAviso('');
    setListo(false);
    try {
      setPremio({ ...(await apiJugador<{ texto: string; puntos: number }>('/jugadores/raspa', {})) });
    } catch (e) {
      setAviso((e as Error).message);
    }
  }

  function revelar() {
    setListo(true);
    alJugar();
  }

  function raspar(e: React.PointerEvent<HTMLCanvasElement>) {
    if (listo || (e.pointerType === 'mouse' && !e.buttons)) return;
    const c = lienzo.current!;
    const g = c.getContext('2d')!;
    const caja = c.getBoundingClientRect();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(((e.clientX - caja.left) / caja.width) * c.width, ((e.clientY - caja.top) / caja.height) * c.height, 26, 0, Math.PI * 2);
    g.fill();
    const datos = g.getImageData(0, 0, c.width, c.height).data;
    let libres = 0;
    for (let i = 3; i < datos.length; i += 64) if (!datos[i]) libres++;
    if (libres > datos.length / 64 / 2) revelar();
  }

  const sinPuntos = saldo < costo;
  return (
    <div className="tarjeta space-y-4 p-5 text-center">
      {premio && (
        <div className="relative mx-auto h-40 w-full max-w-xs overflow-hidden rounded-2xl border-2 border-dashed border-sol-500 bg-sol-300/30">
          <p className="flex h-full items-center justify-center px-4 text-2xl font-semibold" aria-hidden={!listo}>{premio.texto}</p>
          <canvas ref={lienzo} width={320} height={160} onPointerMove={raspar} className={`absolute inset-0 h-full w-full touch-none transition-opacity ${listo ? 'pointer-events-none opacity-0' : ''}`} />
        </div>
      )}
      {premio && !listo && <button type="button" onClick={revelar} className="text-sm font-semibold text-vino-700">Mostrar premio</button>}
      {listo && premio && premio.puntos > 0 && <Confeti />}
      {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
      <button type="button" onClick={comprar} disabled={quedan < 1 || sinPuntos || (!!premio && !listo)} className="boton w-full">
        {quedan < 1 ? 'Vuelve mañana' : sinPuntos ? `Necesitas ${costo} puntos` : costo ? `Comprar raspadito (${costo} puntos)` : 'Raspadito gratis'}
      </button>
    </div>
  );
}
