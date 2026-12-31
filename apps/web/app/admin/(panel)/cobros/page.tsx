import type { AjustePlanes } from '@moqugua/shared';
import { apiAdmin } from '@/lib/admin';
import { darPlan, guardarPlanes, moderar, resolverCobro } from '../../acciones';

interface Panel {
  cobros: { id: string; negocio: string; plan: string; meses: number; monto: number; metodo: string; operacion: string | null; estado: string; creadoEn: string }[];
  ingresos: { total: number; mes: number };
  negocios: { id: string; nombre: string; plan: string; vence: string | null; sello: boolean; documento: string | null; rucValido: boolean; whatsapp: string | null; visitas: number; clics: number }[];
}

export default async function CobrosPage() {
  const [{ cobros, ingresos, negocios }, { planes: ajuste }] = await Promise.all([
    apiAdmin<Panel>('/admin/cobros'),
    apiAdmin<{ planes: AjustePlanes }>('/admin/ajustes'),
  ]);
  const pendientes = cobros.filter((c) => c.estado === 'pendiente');
  const sitio = process.env.SITE_URL ?? 'https://moquegua.info';

  return (
    <main className="space-y-10">
      <section>
        <h1 className="text-3xl font-semibold text-vino-900">Cobros</h1>
        <p className="mt-1 text-sm text-neutral-600">Este mes S/ {ingresos.mes.toFixed(2)} · en total S/ {ingresos.total.toFixed(2)}. Confirma solo cuando veas el dinero en tu cuenta.</p>
        <ul className="tarjeta mt-3 divide-y divide-arena-200">
          {pendientes.length === 0 && <li className="p-4 text-sm text-neutral-500">No hay pagos por revisar.</li>}
          {pendientes.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <span><span className="font-semibold">{c.negocio}</span> · {c.plan} {c.meses} meses · S/ {c.monto.toFixed(2)}<span className="block text-xs text-neutral-500">{c.metodo} · operación {c.operacion ?? '(gratis)'} · {c.creadoEn.slice(0, 10)}</span></span>
              <span className="flex gap-4">
                {(['confirmado', 'rechazado'] as const).map((estado) => (
                  <form key={estado} action={resolverCobro}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="estado" value={estado} /><button className={`font-semibold ${estado === 'confirmado' ? 'text-olivo-600' : 'text-red-700'}`}>{estado === 'confirmado' ? 'Confirmar' : 'Rechazar'}</button></form>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <a href="/admin/exportar/cobros" className="boton-suave mt-3">Descargar pagos (Excel)</a>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Planes y precios</h2>
        <form action={guardarPlanes} className="tarjeta mt-3 space-y-4 p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm">Número Yape<input name="yape" maxLength={20} defaultValue={ajuste.yape} className="campo mt-1" /></label>
            <label className="text-sm">Cuenta o CCI<input name="cuenta" maxLength={80} defaultValue={ajuste.cuenta} className="campo mt-1" /></label>
            <label className="text-sm">Titular<input name="titular" maxLength={100} defaultValue={ajuste.titular} className="campo mt-1" /></label>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(['basico', 'profesional', 'premium'] as const).map((k) => (
              <fieldset key={k} className="space-y-2 rounded-2xl border border-arena-200 p-3 text-sm">
                <legend className="px-1 font-semibold capitalize">{k === 'basico' ? 'Básico' : k}</legend>
                <label className="block">Precio al mes (S/)<input name={`${k}.precioMes`} type="number" min={0} step="0.01" required defaultValue={ajuste.planes[k].precioMes} className="campo mt-1" /></label>
                <label className="block">Fotos<input name={`${k}.fotos`} type="number" min={1} max={20} required defaultValue={ajuste.planes[k].fotos} className="campo mt-1" /></label>
                {([['destacado', 'Aparece primero'], ['cupones', 'Publica cupones'], ['reservas', 'Recibe reservas']] as const).map(([c, texto]) => (
                  <label key={c} className="flex gap-2"><input type="checkbox" name={`${k}.${c}`} defaultChecked={ajuste.planes[k][c]} /> {texto}</label>
                ))}
              </fieldset>
            ))}
          </div>
          <button className="boton w-full">Guardar planes</button>
        </form>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Negocios: plan, sello y reporte</h2>
        <p className="mt-1 text-sm text-neutral-600">Antes de dar el sello, comprueba el RUC o DNI en la <a href="https://e-consultaruc.sunat.gob.pe/cl-ti-itmrconsruc/FrameCriterioBusquedaWeb.jsp" target="_blank" rel="noopener noreferrer" className="underline">consulta de SUNAT</a>.</p>
        <ul className="tarjeta mt-3 divide-y divide-arena-200">
          {negocios.map((n) => (
            <li key={n.id} className="space-y-2 p-4 text-sm">
              <p><span className="font-semibold">{n.nombre}</span> · {n.plan}{n.vence && n.plan !== 'basico' ? ` hasta ${n.vence}` : ''} · {n.visitas} visitas y {n.clics} clics en 30 días</p>
              <p className="text-xs text-neutral-500">{n.documento ? `Documento ${n.documento}${n.rucValido ? ' (RUC con formato correcto)' : ''}` : 'Sin RUC ni DNI'}</p>
              <div className="flex flex-wrap items-center gap-4">
                <form action={darPlan} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={n.id} />
                  <select name="plan" aria-label={`Plan para ${n.nombre}`} className="campo !w-auto !py-1.5" defaultValue="profesional"><option value="profesional">Profesional</option><option value="premium">Premium</option><option value="basico">Básico</option></select>
                  <select name="meses" aria-label="Meses" className="campo !w-auto !py-1.5" defaultValue="6"><option value="1">1</option><option value="3">3</option><option value="6">6</option><option value="12">12</option></select>
                  <button className="font-semibold text-vino-700">Dar sin costo</button>
                </form>
                <form action={moderar}><input type="hidden" name="id" value={n.id} /><input type="hidden" name="selloVerificado" value={String(!n.sello)} /><button className="font-semibold text-vino-700">{n.sello ? 'Quitar sello' : 'Dar sello'}</button></form>
                {n.whatsapp && <a href={`https://wa.me/51${n.whatsapp.replace(/\D/g, '').slice(-9)}?text=${encodeURIComponent(`Hola ${n.nombre}. En los últimos 30 días tu ficha en moquegua.info tuvo ${n.visitas} visitas y ${n.clics} clics a WhatsApp. Revisa tu plan aquí: ${sitio}/mi-negocio`)}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-vino-700">Enviar reporte</a>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
