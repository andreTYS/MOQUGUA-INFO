'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function BuscadorDirectorio({ placeholder }: { placeholder: string }) {
  const [q, setQ] = useState('');
  const router = useRouter();

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    router.push(`/directorio?${params.toString()}`);
  }

  return (
    <form onSubmit={buscar} className="flex w-full max-w-xl gap-2">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-neutral-300 px-4 py-3 text-sm shadow-sm focus:border-emerald-500 focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-lg bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-700"
      >
        Buscar
      </button>
    </form>
  );
}
