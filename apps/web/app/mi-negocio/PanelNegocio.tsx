import type { AjustePlanes, PlanProveedor, ReglasPlan } from '@moqugua/shared';
import { apiNegocio } from '@/lib/negocio';
import { crearCupon, estadoReserva, pedirPlan, validarCupon } from './acciones';

const NOMBRES: Record<PlanProveedor, string> = { basico: 'Básico', profesional: 'Profesional', premium: 'Premium' };

interface Panel {
  plan: PlanProveedor;
  vence: string | null;
  reglas: ReglasPlan;
  planes: AjustePlanes['planes'];
  pago: { yape: string; cuenta: string; titular: string };
  cobros: { id: string; plan: PlanProveedor; meses: number; monto: number; estado: string }[];
  reservas: { id: string; codigo: string; nombre: string; whatsapp: string; fecha: string; hora: string | null; detalle: string; estado: string }[];
  dias: { fecha: string; visitas: number; clics: number }[];
}

interface Cupon { id: string; titulo: string; estado: string; canjeados: number; usados: number; stock: number }

const incluye = (r: ReglasPlan) => [`${r.fotos} fotos`, r.reservas && 'reservas en línea', r.cupones && 'cupones', r.destacado && 'aparece primero'].filter(Boolean).join(', ');

export async function PanelNegocio({ id }: { id: string }) {
  const [resPanel, resCupones] = await Promise.all([apiNegocio(`/mi-negocio/${id}/panel`), apiNegocio(`/mi-negocio/${id}/cupones`)]);
  if (!resPanel.ok || !resCupones.ok) return null;
  const p = (await resPanel.json()) as Panel;
  const cupones = (await resCupones.json()) as Cupon[];
  const visitas = p.dias.reduce((t, d) => t + d.visitas, 0);
  const clics = p.dias.reduce((t, d) => t + d.clics, 0);
  const tope = Math.max(1, ...p.dias.map((d) => d.visitas));
  const pendiente = p.cobros.find((c) => c.estado === 'pendiente');

  return (
    <div className="mt-6 space-y-6 border-t border-arena-200 pt-5">
      <section>
        <h3 className="text-sm font-semibold">Últimos 30 días: {visitas} visitas y {clics} clics a WhatsApp</h3>
        {p.dias.length > 0 && (
          <div className="mt-2 flex h-16 items-end gap-0.5" aria-hidden="true">
            {p.dias.map((d) => <span key={d.fecha} title={`${d.fecha}: ${d.visitas}`} className="max-w-4 flex-1 rounded-t bg-vino-600" style={{ height: `${Math.max(8, (d.visitas / tope) * 100)}%` }} />)}
          </div>
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold">Tu plan: {NOMBRES[p.plan]}{p.vence ? ` hasta el ${p.vence}` : ''}</h3>
        <ul className="mt-2 space-y-1 text-sm text-neutral-600">
          {(['profesional', 'premium'] as const).map((k) => <li key={k}><span className="font-semibold">{NOMBRES[k]}</span> ({p.planes[k].precioMes ? `S/ ${p.planes[k].precioMes} al mes` : 'gratis por lanzamiento'}): {incluye(p.planes[k])}.</li>)}
        </ul>
        {pendiente ? (
          <p className="mt-2 rounded-xl bg-arena-100 p-3 text-sm">Tu pedido del plan {NOMBRES[pendiente.plan]} está en revisión.</p>
        ) : (
          <form action={pedirPlan} className="mt-3 grid gap-2 sm:grid-cols-2">
            <input type="hidden" name="id" value={id} />
            <select name="plan" aria-label="Plan" className="campo"><option value="profesional">Profesional</option><option value="premium">Premium</option></select>
            <select name="meses" aria-label="Meses" className="campo"><option value="1">1 mes</option><option value="3">3 meses</option><option value="6">6 meses</option><option value="12">12 meses</option></select>
            {(p.pago.yape || p.pago.cuenta) && (
              <p className="text-sm sm:col-span-2">Paga{p.pago.yape ? ` por Yape al ${p.pago.yape}` : ''}{p.pago.cuenta ? ` o a la cuenta ${p.pago.cuenta}` : ''}{p.pago.titular ? ` (${p.pago.titular})` : ''} y escribe el número de operación.</p>
            )}
            <select name="metodo" aria-label="Forma de pago" className="campo"><option value="yape">Yape</option><option value="transferencia">Transferencia</option></select>
            <input name="operacion" maxLength={30} placeholder="N.º de operación" aria-label="Número de operación" className="campo" />
            <button className="boton sm:col-span-2">Pedir plan</button>
          </form>
        )}
      </section>

      {(p.reglas.reservas || p.reservas.length > 0) && (
        <section>
          <h3 className="text-sm font-semibold">Reservas</h3>
          <ul className="mt-2 divide-y divide-arena-200 text-sm">
            {p.reservas.length === 0 && <li className="text-neutral-500">Todavía no tienes reservas.</li>}
            {p.reservas.map((r) => (
              <li key={r.id} className="py-3">
                <p className="font-semibold">{r.fecha}{r.hora ? ` · ${r.hora}` : ''} · {r.nombre} <span className="font-normal text-neutral-500">({r.codigo}, {r.estado})</span></p>
                <p className="text-neutral-600">{r.detalle}</p>
                <div className="mt-1 flex flex-wrap gap-4">
                  <a href={`https://wa.me/51${r.whatsapp}?text=${encodeURIComponent(`Hola ${r.nombre}, sobre tu reserva ${r.codigo} del ${r.fecha}:`)}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-vino-700">WhatsApp</a>
                  {(['confirmada', 'rechazada', 'atendida'] as const).map((estado) => (
                    <form key={estado} action={estadoReserva}>
                      <input type="hidden" name="id" value={id} /><input type="hidden" name="reserva" value={r.id} /><input type="hidden" name="estado" value={estado} />
                      <button className="text-neutral-500">{estado === 'confirmada' ? 'Confirmar' : estado === 'rechazada' ? 'Rechazar' : 'Atendida'}</button>
                    </form>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(p.reglas.cupones || cupones.length > 0) && (
        <section>
          <h3 className="text-sm font-semibold">Cupones</h3>
          <form action={validarCupon} className="mt-2 flex gap-2">
            <input type="hidden" name="id" value={id} />
            <input name="codigo" required pattern="[0-9A-Fa-f]{8}" placeholder="Código del cliente" aria-label="Código del cliente" className="campo min-w-0 flex-1" />
            <button className="boton">Validar</button>
          </form>
          <ul className="mt-2 text-sm">
            {cupones.map((c) => <li key={c.id} className="py-1"><span className="font-semibold">{c.titulo}</span> · {c.estado === 'pendiente' ? 'en revisión' : c.estado} · {c.canjeados} de {c.stock} canjeados, {c.usados} usados</li>)}
          </ul>
          {p.reglas.cupones && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-semibold text-vino-700">Ofrecer un cupón nuevo</summary>
              <form action={crearCupon} className="mt-3 grid gap-2 sm:grid-cols-2">
                <input type="hidden" name="id" value={id} />
                <input name="titulo" required minLength={3} maxLength={100} placeholder="Ej. 15% en tu consumo" aria-label="Título del cupón" className="campo sm:col-span-2" />
                <input name="descripcion" required minLength={5} maxLength={300} placeholder="Condiciones" aria-label="Condiciones del cupón" className="campo sm:col-span-2" />
                <input name="stock" type="number" min={1} required placeholder="Cantidad" aria-label="Cantidad" className="campo" />
                <input name="venceEl" type="date" aria-label="Válido hasta" className="campo" />
                <button className="boton sm:col-span-2">Enviar a revisión</button>
              </form>
            </details>
          )}
        </section>
      )}
    </div>
  );
}
