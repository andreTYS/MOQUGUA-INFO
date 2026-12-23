'use client';

import { useRouter } from 'next/navigation';
import { COOKIE_MODO, type ModoExperiencia } from '@/lib/modo';

export function SelectorModo({ modoActual }: { modoActual: ModoExperiencia }) {
  const router = useRouter();

  function elegir(modo: ModoExperiencia) {
    document.cookie = `${COOKIE_MODO}=${modo}; path=/; max-age=${60 * 60 * 24 * 365}`;
    router.refresh();
  }

  return (
    <div className="inline-flex rounded-full bg-white/10 p-1 ring-1 ring-white/20" role="group" aria-label="Modo de experiencia">
      {([['local', 'Vivo en Moquegua'], ['turista', 'Visito Moquegua']] as const).map(([modo, texto]) => (
        <button
          key={modo}
          onClick={() => elegir(modo)}
          aria-pressed={modoActual === modo}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition ${modoActual === modo ? 'bg-white text-vino-900' : 'text-white hover:bg-white/10'}`}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}
