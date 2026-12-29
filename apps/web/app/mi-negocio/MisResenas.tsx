import { apiNegocio } from '@/lib/negocio';
import { responder } from './acciones';

type Resena = { id: string; nombre: string; estrellas: number; comentario: string; respuesta?: string | null };

export async function MisResenas({ id }: { id: string }) {
  const res = await apiNegocio(`/mi-negocio/${id}/resenas`);
  const lista = res.ok ? ((await res.json()) as Resena[]) : [];
  if (!lista.length) return null;
  return (
    <div className="mt-6 space-y-4 border-t border-arena-200 pt-5">
      <h3 className="text-sm font-semibold">Reseñas de tus clientes</h3>
      {lista.map((r) => (
        <form key={r.id} action={responder} className="space-y-2 text-sm">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="resena" value={r.id} />
          <p><strong>{r.nombre}</strong> · {r.estrellas}/5<br />{r.comentario}</p>
          <textarea name="respuesta" rows={2} maxLength={600} defaultValue={r.respuesta ?? ''} placeholder="Tu respuesta (pública)" aria-label="Tu respuesta" className="campo" />
          <button className="boton-suave !py-2">Responder</button>
        </form>
      ))}
    </div>
  );
}
