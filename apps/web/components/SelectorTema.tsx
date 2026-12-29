'use client';

import { useEffect, useState } from 'react';
import { Check, Palette } from 'lucide-react';

const TEMAS = [
  { id: '', nombre: 'Clásico', colores: ['#6f1d37', '#b9661a', '#47632f'] },
  { id: 'sol', nombre: 'Sol de Moquegua', colores: ['#ff6b1a', '#00a6a6', '#ffd23f'] },
  { id: 'fiesta', nombre: 'Fiesta andina', colores: ['#e6007e', '#0077ff', '#ffc300'] },
  { id: 'valle', nombre: 'Valle fresco', colores: ['#00c853', '#2962ff', '#ff9100'] },
];

export function SelectorTema() {
  const [abierto, setAbierto] = useState(false);
  const [tema, setTema] = useState('');

  useEffect(() => setTema(document.documentElement.dataset.tema ?? ''), []);

  function elegir(id: string) {
    if (id) document.documentElement.dataset.tema = id;
    else delete document.documentElement.dataset.tema;
    // En modo privado puede no guardarse; el tema igual se aplica.
    try { localStorage.setItem('tema', id); } catch {}
    setTema(id);
    setAbierto(false);
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-label="Cambiar colores" className="rounded-full p-2 text-vino-700 hover:bg-arena-100">
        <Palette className="h-5 w-5" aria-hidden="true" />
      </button>
      {abierto && (
        <>
          <button type="button" aria-hidden="true" tabIndex={-1} onClick={() => setAbierto(false)} className="fixed inset-0 h-screen w-screen cursor-default" />
          <ul className="tarjeta absolute right-0 z-10 mt-2 w-56 p-2 text-sm text-neutral-900 shadow-xl">
            {TEMAS.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => elegir(t.id)} aria-pressed={tema === t.id} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-arena-100">
                  <span className="flex -space-x-1">{t.colores.map((c) => <span key={c} className="h-4 w-4 rounded-full ring-1 ring-white" style={{ background: c }} />)}</span>
                  <span className="flex-1">{t.nombre}</span>
                  {tema === t.id && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
