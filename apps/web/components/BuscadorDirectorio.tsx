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
        className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm shadow-sm focus:border-vino-600 focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-lg bg-vino-700 px-5 py-3 text-sm font-medium text-white hover:bg-vino-900"
      >
        Buscar
      </button>
    </form>
  );
}
