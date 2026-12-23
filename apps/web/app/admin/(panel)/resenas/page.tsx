import { apiAdmin } from '@/lib/admin';
import { moderarResena } from '../../acciones';

interface Pendiente { id: string; negocio: string; nombre: string; estrellas: number; comentario: string }

export default async function ResenasAdminPage() {
  const lista = await apiAdmin<Pendiente[]>('/admin/resenas');
  return (
    <main className="max-w-2xl">
      <h1 className="text-3xl font-semibold text-vino-900">Reseñas por aprobar</h1>
      {lista.length === 0 && <p className="mt-4 text-neutral-600">No hay reseñas pendientes.</p>}
      <ul className="mt-6 space-y-3">
        {lista.map((r) => (
          <li key={r.id} className="tarjeta p-4">
            <p className="font-semibold">{r.negocio}</p>
            <p className="text-sm text-neutral-500">{r.nombre} · {r.estrellas} de 5</p>
            <p className="mt-2 text-sm whitespace-pre-line">{r.comentario}</p>
            <form action={moderarResena} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={r.id} />
              <button name="estado" value="aprobado" className="boton !py-2">Publicar</button>
              <button name="estado" value="rechazado" className="boton-suave !py-2">Rechazar</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
