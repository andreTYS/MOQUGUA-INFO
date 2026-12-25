'use client';

import { useActionState } from 'react';
import { darAcceso } from '../../acciones';

export function DarAcceso({ id }: { id: string }) {
  const [mensaje, accion, enviando] = useActionState(darAcceso, '');
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold text-vino-700">Dar acceso al dueño</summary>
      <form action={accion} className="mt-2 flex flex-wrap gap-2">
        <input type="hidden" name="id" value={id} />
        <input name="correo" type="email" required placeholder="correo del dueño" aria-label="Correo del dueño" className="campo !w-auto" />
        <button disabled={enviando} className="boton-suave !py-2">Crear acceso</button>
      </form>
      {mensaje && <p role="status" className="mt-2 rounded-xl bg-arena-100 p-3 break-all">{mensaje}</p>}
    </details>
  );
}
