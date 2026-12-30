'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Palette, X } from 'lucide-react';
import { TEMAS } from '@/lib/temas';

export function SelectorTema() {
  const [abierto, setAbierto] = useState(false);
  const [tema, setTema] = useState('');

  useEffect(() => setTema(document.documentElement.dataset.tema ?? ''), []);
  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [abierto]);

  function elegir(id: string) {
    if (id) document.documentElement.dataset.tema = id;
    else delete document.documentElement.dataset.tema;
    // En modo privado puede no guardarse; el tema igual se aplica.
    try { localStorage.setItem('tema', id); } catch {}
    setTema(id);
  }

  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} aria-haspopup="dialog" aria-label="Cambiar colores" className="rounded-full p-2 text-vino-700 hover:bg-arena-100">
        <Palette className="h-5 w-5" aria-hidden="true" />
      </button>
      {/* Fuera del encabezado: su desenfoque encerraría el panel dentro de la barra. */}
      {abierto && createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 md:items-center" onClick={() => setAbierto(false)}>
          <div role="dialog" aria-modal="true" aria-label="Elige tus colores" onClick={(e) => e.stopPropagation()} className="tarjeta max-h-[80vh] w-full max-w-md overflow-y-auto rounded-b-none p-5 md:rounded-b-3xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Elige tus colores</h2>
              <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar" className="rounded-full p-2 hover:bg-arena-100"><X className="h-5 w-5" aria-hidden="true" /></button>
            </div>
            {['Elegantes', 'Oscuros', 'Vivos'].map((grupo) => (
              <div key={grupo} className="mt-4">
                <p className="rotulo">{grupo}</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {TEMAS.filter((t) => t.grupo === grupo).map((t) => (
                    <button key={t.id} type="button" onClick={() => elegir(t.id)} aria-pressed={tema === t.id} className={`overflow-hidden rounded-2xl border-2 text-left ${tema === t.id ? 'border-vino-600' : 'border-arena-200'}`}>
                      {/* Muestra: franja con la paleta en degradado y sus tres tonos sobre el fondo del tema. */}
                      <span className="block" style={{ background: t.fondo }}>
                        <span className="block h-4" style={{ background: `linear-gradient(90deg, ${t.colores.join(', ')})` }} />
                        <span className="flex h-10 items-center justify-center">
                          {t.colores.map((c) => <span key={c} className="-ml-1.5 h-6 w-6 rounded-full shadow-md ring-2 ring-white/70 first:ml-0" style={{ background: c }} />)}
                        </span>
                      </span>
                      <span className="flex items-center justify-between gap-1 px-3 py-2 text-xs font-semibold">
                        {t.nombre}
                        {tema === t.id && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
