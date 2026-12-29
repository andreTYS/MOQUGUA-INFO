import { TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { Sugerencias } from '@/components/Sugerencias';
import { Search } from 'lucide-react';

// Formulario GET: funciona incluso antes de que cargue JavaScript.
export function BuscadorDirectorio({ placeholder }: { placeholder: string }) {
  return (
    <form action="/directorio" className="tarjeta flex w-full flex-col gap-2 p-2 text-neutral-900 shadow-2xl shadow-vino-900/20 sm:flex-row">
      <label className="flex flex-1 items-center gap-2 px-3 text-neutral-400">
        <Search className="h-5 w-5" aria-hidden="true" />
        <input name="q" list="sugerencias" placeholder={placeholder} aria-label="Qué buscas" className="w-full py-3 text-sm text-neutral-900 outline-none" />
      </label>
      <Sugerencias />
      <select name="provinciaSlug" aria-label="Provincia" className="rounded-xl bg-arena-100 px-3 py-3 text-sm">
        <option value="">Toda la región</option>
        {TAXONOMIA_TERRITORIAL.map((p) => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}
      </select>
      <button type="submit" className="boton">Buscar</button>
    </form>
  );
}
