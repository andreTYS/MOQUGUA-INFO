import { CATEGORIAS_PRINCIPALES } from '@moqugua/shared';

// Sugerencias al escribir, sin JavaScript adicional.
export function Sugerencias() {
  return (
    <datalist id="sugerencias">
      {CATEGORIAS_PRINCIPALES.flatMap((c) => c.subcategorias).map((s) => <option key={s.slug} value={s.nombre} />)}
    </datalist>
  );
}
