import { apiNegocio } from '@/lib/negocio';
import { distrito, subcategoria } from '@/lib/datos';
import { cotizarPedido } from './acciones';

interface Pedido {
  id: string;
  nombre: string;
  subcategoriaSlug: string;
  distritoSlug: string;
  descripcion: string;
  creadoEn: string;
  propuesta: { precio: number; mensaje: string } | null;
  resultado: 'abierto' | 'elegido' | 'otro' | 'cerrado';
  whatsapp: string | null;
}

const ESTADOS = { abierto: 'El cliente aún no elige.', elegido: '¡Te eligieron!', otro: 'Eligió a otro proveedor.', cerrado: 'El cliente cerró el pedido.' };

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
            {s.propuesta && <p className="mt-2 font-semibold">Tu propuesta: S/ {s.propuesta.precio}. <span className="font-normal text-neutral-600">{ESTADOS[s.resultado]}</span></p>}
            {s.whatsapp && <a href={`https://wa.me/51${s.whatsapp}?text=${encodeURIComponent(`Hola ${s.nombre}, me elegiste en moquegua.info para: "${s.descripcion}".`)}`} target="_blank" rel="noopener noreferrer" className="boton mt-2 !py-2">Escribir al {s.whatsapp}</a>}
            {s.resultado === 'abierto' && (
              <details className="mt-2" open={!s.propuesta}>
                <summary className="cursor-pointer font-semibold text-vino-700">{s.propuesta ? 'Cambiar mi precio' : 'Enviar mi precio'}</summary>
                <form action={cotizarPedido} className="mt-2 grid gap-2">
                  <input type="hidden" name="id" value={id} /><input type="hidden" name="pedido" value={s.id} />
                  <input name="precio" type="number" min={1} step="0.01" required defaultValue={s.propuesta?.precio} placeholder="Precio en soles" aria-label="Precio en soles" className="campo" />
                  <input name="mensaje" required minLength={5} maxLength={300} defaultValue={s.propuesta?.mensaje} placeholder="Qué incluye y cuándo puedes ir" aria-label="Mensaje" className="campo" />
                  <button className="boton">Enviar propuesta</button>
                </form>
              </details>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
