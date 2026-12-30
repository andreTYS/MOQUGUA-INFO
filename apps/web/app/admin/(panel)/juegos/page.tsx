import { apiAdmin } from '@/lib/admin';
import { urlFoto } from '@/lib/datos';
import { alternarPremio, borrarPregunta, crearPregunta, crearPremio, entregarCanje } from '../../acciones';

interface Pregunta { id: string; enunciado: string; opciones: string[]; correcta: number; imagen: string | null; video: string | null }
interface Premio { id: string; titulo: string; negocio: string; cantidad: number; activo: boolean; venceEl: string | null }
interface Canje { id: string; premioId: string; codigo: string; whatsapp: string; entregado: boolean }

export default async function JuegosAdminPage() {
  const { preguntas, premios, canjes } = await apiAdmin<{ preguntas: Pregunta[]; premios: Premio[]; canjes: Canje[] }>('/admin/juegos');
  return (
    <main className="space-y-10">
      <section>
        <h1 className="text-3xl font-semibold text-vino-900">Premios</h1>
        <p className="mt-1 text-sm text-neutral-600">Publica solo premios que el negocio haya confirmado.</p>
        <form action={crearPremio} className="tarjeta mt-4 grid gap-3 p-4 sm:grid-cols-2">
          <input name="titulo" required minLength={3} placeholder="Premio (ej. Almuerzo para 2)" aria-label="Premio" className="campo" />
          <input name="negocio" required minLength={2} placeholder="Negocio que lo ofrece" aria-label="Negocio" className="campo" />
          <input name="condiciones" required minLength={5} placeholder="Condiciones para recogerlo" aria-label="Condiciones" className="campo sm:col-span-2" />
          <input name="cantidad" type="number" min={1} required placeholder="Cantidad" aria-label="Cantidad" className="campo" />
          <input name="venceEl" type="date" aria-label="Válido hasta" className="campo" />
          <button className="boton sm:col-span-2">Publicar premio</button>
        </form>
        <ul className="tarjeta mt-3 divide-y divide-arena-200">
          {premios.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 p-4 text-sm">
              <span><span className="font-semibold">{p.titulo}</span> · {p.negocio}<span className="block text-xs text-neutral-500">{canjes.filter((c) => c.premioId === p.id).length} de {p.cantidad} ganados{p.venceEl ? ` · hasta ${p.venceEl}` : ''}{p.activo ? '' : ' · pausado'}</span></span>
              <form action={alternarPremio}><input type="hidden" name="id" value={p.id} /><button className="font-semibold text-vino-700">{p.activo ? 'Pausar' : 'Activar'}</button></form>
            </li>
          ))}
          {premios.length === 0 && <li className="p-4 text-sm text-neutral-500">Sin premios todavía.</li>}
        </ul>
        {canjes.length > 0 && (
          <ul className="tarjeta mt-3 divide-y divide-arena-200">
            {canjes.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 p-4 text-sm">
                <span><span className="font-semibold tracking-wider">{c.codigo}</span> · {c.whatsapp}<span className="block text-xs text-neutral-500">{premios.find((p) => p.id === c.premioId)?.titulo}</span></span>
                {c.entregado ? <span className="text-xs font-semibold text-olivo-600">Entregado</span> : <form action={entregarCanje}><input type="hidden" name="id" value={c.id} /><button className="font-semibold text-vino-700">Marcar entregado</button></form>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Preguntas</h2>
        <form action={crearPregunta} className="tarjeta mt-4 grid gap-3 p-4 sm:grid-cols-2">
          <input name="enunciado" required minLength={5} placeholder="Pregunta" aria-label="Pregunta" className="campo sm:col-span-2" />
          {[0, 1, 2].map((n) => (
            <div key={n} className="space-y-1">
              <input name={`opcion${n}`} required={n < 2} placeholder={`Opción ${n + 1}${n === 2 ? ' (opcional)' : ''}`} aria-label={`Opción ${n + 1}`} className="campo" />
              <label className="block text-xs text-neutral-500">Foto de la opción (para responder tocando)<input name={`foto${n}`} type="file" accept="image/*" className="campo mt-1" /></label>
            </div>
          ))}
          <select name="correcta" aria-label="Respuesta correcta" className="campo"><option value="0">Correcta: opción 1</option><option value="1">Correcta: opción 2</option><option value="2">Correcta: opción 3</option></select>
          <label className="text-sm">Foto (hasta 5 MB)<input name="foto" type="file" accept="image/*" className="campo mt-1" /></label>
          <label className="text-sm">o video (YouTube o .mp4)<input name="video" type="url" placeholder="https://..." className="campo mt-1" /></label>
          <input name="credito" placeholder="Autor de la foto" aria-label="Autor de la foto" className="campo sm:col-span-2" />
          <button className="boton sm:col-span-2">Agregar pregunta</button>
        </form>
        <ul className="tarjeta mt-3 divide-y divide-arena-200">
          {preguntas.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3 text-sm">
              {p.imagen ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imagen.startsWith('/') ? p.imagen : urlFoto(p.imagen)} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
              ) : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-arena-100 text-xs">{p.video ? 'Video' : 'Texto'}</span>}
              <span className="flex-1"><span className="font-semibold">{p.enunciado}</span><span className="block text-xs text-neutral-500">Correcta: {p.opciones[p.correcta]}</span></span>
              <form action={borrarPregunta}><input type="hidden" name="id" value={p.id} /><button className="font-semibold text-red-700">Eliminar</button></form>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
