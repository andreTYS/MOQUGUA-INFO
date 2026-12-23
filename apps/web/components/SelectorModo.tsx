'use client';

import { useRouter } from 'next/navigation';
import { COOKIE_MODO, type ModoExperiencia } from '@/lib/modo';

interface Props {
  modoActual?: ModoExperiencia;
}

export function SelectorModo({ modoActual }: Props) {
  const router = useRouter();

  function elegir(modo: ModoExperiencia) {
    document.cookie = `${COOKIE_MODO}=${modo}; path=/; max-age=${60 * 60 * 24 * 365}`;
    router.refresh();
  }

  return (
    <div className="flex gap-3">
      <button
        onClick={() => elegir('local')}
        className={`rounded-full px-5 py-2 text-sm font-medium transition ${
          modoActual === 'local'
            ? 'bg-emerald-600 text-white'
            : 'bg-white text-emerald-700 ring-1 ring-emerald-600'
        }`}
      >
        Vivo en Moquegua
      </button>
      <button
        onClick={() => elegir('turista')}
        className={`rounded-full px-5 py-2 text-sm font-medium transition ${
          modoActual === 'turista'
            ? 'bg-sky-600 text-white'
            : 'bg-white text-sky-700 ring-1 ring-sky-600'
        }`}
      >
        Visito Moquegua
      </button>
    </div>
  );
}
