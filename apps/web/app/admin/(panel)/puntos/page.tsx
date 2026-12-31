import QRCode from 'qrcode';
import type { AjustePuntos, PremioAzar } from '@moqugua/shared';
import { apiAdmin } from '@/lib/admin';
import { crearCupon, crearLugar, guardarPuntos, publicarCupon, quitarLugar, usarVale } from '../../acciones';

interface Panel {
  cupones: { id: string; titulo: string; negocio: string; descripcion: string; costo: number; stock: number; estado: string; canjeados: number; usados: number }[];
  lugares: { id: string; nombre: string; codigo: string; puntos: number; activo: boolean }[];
  vales: { id: string; codigo: string; estado: string; titulo: string }[];
  jugadores: number;
}
type Persona = { nombre: string; whatsapp: string; distrito: string; puntos: number };

const NUMEROS = [
  ['registro', 'Puntos al registrarse'],
  ['porAcierto', 'Trivia: por acierto'],
  ['bonoPerfecta', 'Trivia: extra por acertar todo'],
  ['triviasDia', 'Trivia: partidas con puntos al día'],
  ['girosDia', 'Ruleta: giros al día'],
  ['raspaDia', 'Raspa: intentos al día'],
  ['raspaCosto', 'Raspa: costo en puntos'],
] as const;

function Sectores({ juego, lista }: { juego: 'ruleta' | 'raspa'; lista: PremioAzar[] }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{juego === 'ruleta' ? 'Premios de la ruleta' : 'Premios del raspa y gana'} (texto, puntos, peso)</legend>
      {Array.from({ length: 8 }, (_, n) => (
        <div key={n} className="flex gap-2">
          <input name={`${juego}.texto`} maxLength={30} defaultValue={lista[n]?.texto} placeholder="Texto" aria-label={`${juego} texto ${n + 1}`} className="campo min-w-0 flex-1 !py-1.5" />
          <input name={`${juego}.puntos`} type="number" min={0} defaultValue={lista[n]?.puntos} aria-label={`${juego} puntos ${n + 1}`} className="campo !w-20 !py-1.5" />
          <input name={`${juego}.peso`} type="number" min={1} defaultValue={lista[n]?.peso} aria-label={`${juego} peso ${n + 1}`} className="campo !w-20 !py-1.5" />
        </div>
      ))}
    </fieldset>
  );
}

export default async function PuntosAdminPage({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const { aviso } = await searchParams;
  const [{ puntos }, panel, audiencia] = await Promise.all([
    apiAdmin<{ puntos: AjustePuntos }>('/admin/ajustes'),
    apiAdmin<Panel>('/admin/puntos'),
    apiAdmin<Persona[]>('/admin/campanas'),
  ]);
  const sitio = process.env.SITE_URL ?? 'http://localhost:3001';
  const lugares = await Promise.all(panel.lugares.filter((l) => l.activo).map(async (l) => ({ ...l, qr: await QRCode.toDataURL(`${sitio}/checkin/${l.codigo}`, { width: 600, margin: 2 }) })));

  return (
    <main className="space-y-10">
      {aviso && <p role="status" className="rounded-xl bg-arena-100 p-3 text-sm">{aviso === 'ok' ? 'Reglas guardadas.' : 'No se guardó: cada juego necesita de 2 a 8 premios completos.'}</p>}
      <section>
        <h1 className="text-3xl font-semibold text-vino-900">Puntos</h1>
        <p className="mt-1 text-sm text-neutral-600">{panel.jugadores} personas registradas. El peso indica qué tan seguido sale un premio.</p>
        <form action={guardarPuntos} className="tarjeta mt-3 space-y-5 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {NUMEROS.map(([k, texto]) => <label key={k} className="text-sm">{texto}<input name={k} type="number" min={0} required defaultValue={puntos[k]} className="campo mt-1" /></label>)}
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Sectores juego="ruleta" lista={puntos.ruleta} />
            <Sectores juego="raspa" lista={puntos.raspa} />
          </div>
          <button className="boton w-full">Guardar reglas</button>
        </form>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Cupones</h2>
        <form action={crearCupon} className="tarjeta mt-3 grid gap-3 p-4 sm:grid-cols-2">
          <input name="titulo" required minLength={3} placeholder="Título del cupón" aria-label="Título del cupón" className="campo" />
          <input name="negocio" required minLength={2} placeholder="Negocio" aria-label="Negocio" className="campo" />
          <input name="descripcion" required minLength={5} placeholder="Condiciones" aria-label="Condiciones del cupón" className="campo sm:col-span-2" />
          <input name="costo" type="number" min={1} required placeholder="Costo en puntos" aria-label="Costo en puntos" className="campo" />
          <input name="stock" type="number" min={1} required placeholder="Cantidad" aria-label="Cantidad" className="campo" />
          <input name="venceEl" type="date" aria-label="Válido hasta" className="campo" />
          <button className="boton">Publicar cupón</button>
        </form>
        <ul className="tarjeta mt-3 divide-y divide-arena-200">
          {panel.cupones.length === 0 && <li className="p-4 text-sm text-neutral-500">Sin cupones todavía.</li>}
          {panel.cupones.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <span><span className="font-semibold">{c.titulo}</span> · {c.negocio} · {c.estado}<span className="block text-xs text-neutral-500">{c.descripcion} · {c.canjeados} de {c.stock} canjeados, {c.usados} usados</span></span>
              <form action={publicarCupon} className="flex items-center gap-2">
                <input type="hidden" name="id" value={c.id} />
                <input name="costo" type="number" min={1} required defaultValue={c.costo || ''} placeholder="Puntos" aria-label={`Puntos de ${c.titulo}`} className="campo !w-24 !py-1.5" />
                <button name="estado" value="activo" className="font-semibold text-olivo-600">{c.estado === 'activo' ? 'Actualizar' : 'Publicar'}</button>
                {c.estado === 'activo' && <button name="estado" value="pausado" className="font-semibold text-red-700">Pausar</button>}
              </form>
            </li>
          ))}
        </ul>
        {panel.vales.length > 0 && (
          <ul className="tarjeta mt-3 divide-y divide-arena-200">
            {panel.vales.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span><span className="font-semibold tracking-wider">{v.codigo}</span> · {v.titulo}</span>
                {v.estado === 'usado' ? <span className="text-xs font-semibold text-olivo-600">Usado</span> : <form action={usarVale}><input type="hidden" name="id" value={v.id} /><button className="font-semibold text-vino-700">Marcar usado</button></form>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Lugares con QR</h2>
        <p className="mt-1 text-sm text-neutral-600">Imprime el código y ponlo en el lugar. Cada persona gana el sello una sola vez.</p>
        <form action={crearLugar} className="tarjeta mt-3 flex flex-wrap gap-3 p-4">
          <input name="nombre" required minLength={3} placeholder="Nombre del lugar" aria-label="Nombre del lugar" className="campo min-w-0 flex-1" />
          <input name="puntos" type="number" min={1} required placeholder="Puntos" aria-label="Puntos del lugar" className="campo !w-28" />
          <button className="boton">Crear QR</button>
        </form>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {lugares.map((l) => (
            <li key={l.id} className="tarjeta p-4 text-center text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.qr} alt={`QR de ${l.nombre}`} className="mx-auto w-40 rounded-xl" />
              <p className="mt-2 font-semibold">{l.nombre} · {l.puntos} puntos</p>
              <a href={l.qr} download={`qr-${l.nombre}.png`} className="font-semibold text-vino-700">Descargar</a>
              <form action={quitarLugar}><input type="hidden" name="id" value={l.id} /><button className="font-semibold text-red-700">Desactivar</button></form>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Campañas</h2>
        <p className="mt-1 text-sm text-neutral-600">{audiencia.length} personas aceptaron recibir ofertas. Los mensajes se envían uno por uno desde tu WhatsApp.</p>
        <a href="/admin/exportar/campanas" className="boton-suave mt-3">Descargar lista (Excel)</a>
        <ul className="tarjeta mt-3 divide-y divide-arena-200">
          {audiencia.slice(0, 100).map((a) => (
            <li key={a.whatsapp} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span>{a.nombre} · {a.puntos} puntos</span>
              <a href={`https://wa.me/51${a.whatsapp}?text=${encodeURIComponent(`Hola ${a.nombre}, tienes ${a.puntos} puntos en moquegua.info. Cámbialos aquí: ${sitio}/puntos`)}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-vino-700">Escribir</a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
