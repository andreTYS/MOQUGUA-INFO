import { apiNegocio } from '@/lib/negocio';
import { distrito, subcategoria } from '@/lib/datos';
import { tomarPedido } from './acciones';

interface Pedido {
  id: string;
  nombre: string;
  subcategoriaSlug: string;
  distritoSlug: string;
  descripcion: string;
  creadoEn: string;
  cupos: number;
  whatsapp: string | null;
}

export async function Pedidos({ id }: { id: string }) {
  const res = await apiNegocio(`/mi-negocio/${id}/pedidos`);
  if (!res.ok) return null;
  const lista = (await res.json()) as Pedido[];

  return (
    <section className="mt-6 border-t border-arena-200 pt-5">
      <h3 className="text-sm font-semibold">Lo que la gente está pidiendo</h3>
      {lista.length === 0 && <p className="mt-2 text-sm text-neutral-500">No hay pedidos de tu servicio en tu provincia por ahora.</p>}
      <ul className="mt-2 space-y-3">
        {lista.map((s) => (
          <li key={s.id} className="rounded-2xl border border-arena-200 p-3 text-sm">
            <p className="font-semibold">{s.nombre} · {subcategoria(s.subcategoriaSlug)?.nombre} en {distrito(s.distritoSlug)?.nombre}</p>
            <p className="text-xs text-neutral-500">{new Date(s.creadoEn).toLocaleString('es-PE', { timeZone: 'America/Lima' })}</p>
            <p className="mt-1 whitespace-pre-line">{s.descripcion}</p>
            {s.whatsapp ? (
              <a href={`https://wa.me/51${s.whatsapp}?text=${encodeURIComponent(`Hola ${s.nombre}, vi en moquegua.info que necesitas: "${s.descripcion}". Puedo atenderte.`)}`} target="_blank" rel="noopener noreferrer" className="boton mt-2 !py-2">Escribir al {s.whatsapp}</a>
            ) : (
              <form action={tomarPedido} className="mt-2 flex flex-wrap items-center gap-3">
                <input type="hidden" name="id" value={id} /><input type="hidden" name="pedido" value={s.id} />
                <button className="boton !py-2">Quiero atenderlo</button>
                <span className="text-xs text-neutral-500">{s.cupos === 1 ? 'Queda 1 cupo' : `Quedan ${s.cupos} cupos`}</span>
              </form>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
