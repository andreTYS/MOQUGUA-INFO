import type { Metadata } from 'next';
import Link from 'next/link';
import { METODOS_PAGO, distrito, urlFoto, type Ficha } from '@/lib/datos';
import { apiNegocio } from '@/lib/negocio';
import { borrarFoto, cambiarClave, guardar, salir } from './acciones';
import { CamposHorario } from '@/components/CamposHorario';
import { PanelNegocio } from './PanelNegocio';
import { Pedidos } from './Pedidos';
import { AvisosNegocio } from './AvisosNegocio';
import { MisResenas } from './MisResenas';
import { SubirFoto } from './SubirFoto';

export const metadata: Metadata = { title: 'Mi negocio', robots: { index: false } };

type Mio = Ficha & { estadoModeracion: string; visitasPerfil: number; clicsWhatsapp: number; galeriaUrls: string[] };

const AVISOS: Record<string, string> = {
  guardado: 'Cambios guardados.',
  foto: 'Foto agregada.',
  borrada: 'Foto eliminada.',
  clave: 'Clave cambiada.',
  plan: 'Pedido enviado. El equipo lo revisará.',
  cupon: 'Cupón enviado a revisión.',
  pedido: 'Propuesta enviada. Si el cliente te elige, verás su WhatsApp aquí.',
  validado: 'Cupón válido: ya quedó usado.',
  error: 'No se pudo completar. Revisa los datos.',
};
const ESTADOS: Record<string, string> = { pendiente: 'En revisión', aprobado: 'Publicado', rechazado: 'Rechazado', suspendido: 'Suspendido' };

export default async function MiNegocioPage({ searchParams }: { searchParams: Promise<{ aviso?: string; detalle?: string }> }) {
  const { aviso, detalle } = await searchParams;
  const res = await apiNegocio('/mi-negocio');
  if (!res.ok) throw new Error(`Error ${res.status}`);
  const negocios = (await res.json()) as Mio[];

  return (
    <main className="contenedor max-w-2xl py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-vino-900">Mi negocio</h1>
        <form action={salir}><button className="text-sm font-semibold text-neutral-500">Cerrar sesión</button></form>
      </div>
      {aviso && AVISOS[aviso] && <p role="status" className="mt-4 rounded-xl bg-arena-100 p-3 text-sm">{(aviso === 'error' && detalle) || AVISOS[aviso]}</p>}
      {negocios.length === 0 && <p className="mt-6 text-neutral-600">Tu cuenta todavía no tiene negocios.</p>}

      {negocios.map((n) => (
        <section key={n.id} className="tarjeta mt-6 p-5 md:p-7">
          <p className="rotulo">{ESTADOS[n.estadoModeracion]} · {distrito(n.distritoSlug)?.nombre}</p>
          <h2 className="mt-1 text-xl font-semibold">{n.razonSocialONombre}</h2>
          <p className="mt-1 text-sm text-neutral-600">{n.visitasPerfil} visitas · {n.clicsWhatsapp} clics a WhatsApp</p>
          {n.estadoModeracion === 'aprobado' && <Link href={`/proveedores/${n.id}`} className="text-sm font-semibold text-vino-700">Ver mi ficha pública →</Link>}

          {n.estadoModeracion === 'pendiente' && <p className="mt-2 rounded-xl bg-arena-100 p-3 text-sm">Ya puedes enviar precios. Tu ficha saldrá en el directorio cuando el equipo la apruebe.</p>}
          <div className="mt-4"><AvisosNegocio id={n.id} /></div>
          <Pedidos id={n.id} />
          <h3 className="mt-5 text-sm font-semibold">Fotos ({n.galeriaUrls.length})</h3>
          <div className="mt-2 flex flex-wrap items-start gap-3">
            {n.galeriaUrls.map((foto) => (
              <form key={foto} action={borrarFoto} className="text-center text-xs">
                <input type="hidden" name="id" value={n.id} />
                <input type="hidden" name="foto" value={foto} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={urlFoto(foto)} alt="Foto de tu negocio" className="h-24 w-24 rounded-xl object-cover" />
                <button className="mt-1 font-semibold text-red-700">Eliminar</button>
              </form>
            ))}
            {/* El máximo depende del plan; lo controla la API. */}
            <SubirFoto id={n.id} />
          </div>

          <form action={guardar} className="mt-6 space-y-3 border-t border-arena-200 pt-5">
            <input type="hidden" name="id" value={n.id} />
            <label className="block text-sm font-medium">Descripción<textarea name="descripcion" rows={4} maxLength={800} defaultValue={n.descripcion ?? ''} className="campo mt-1" /></label>
            <CamposHorario horario={n.horario} />
            <label className="block text-sm font-medium">Nota sobre el horario<input name="horariosAtencion" maxLength={120} defaultValue={n.horariosAtencion ?? ''} className="campo mt-1" /></label>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Servicios y precios (deja vacío para quitar)</legend>
              {[...(n.servicios ?? []), {}, {}, {}].slice(0, 15).map((s: { nombre?: string; precio?: string }, i) => (
                <div key={`${i}-${s.nombre ?? ''}`} className="flex gap-2">
                  <input name="servicio" maxLength={60} defaultValue={s.nombre} placeholder="Servicio" aria-label="Servicio" className="campo min-w-0 flex-1" />
                  <input name="precio" maxLength={20} defaultValue={s.precio} placeholder="S/" aria-label="Precio" className="campo !w-24" />
                </div>
              ))}
            </fieldset>
            <label className="block text-sm font-medium">Dirección o referencia<input name="direccionReferencial" maxLength={160} defaultValue={n.direccionReferencial ?? ''} className="campo mt-1" /></label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">WhatsApp<input name="whatsapp" type="tel" defaultValue={n.contacto?.whatsapp ?? ''} className="campo mt-1" /></label>
              <label className="block text-sm font-medium">Teléfono<input name="telefono" type="tel" defaultValue={n.contacto?.telefono ?? ''} className="campo mt-1" /></label>
            </div>
            <label className="block text-sm font-medium">Página web<input name="sitioWeb" type="url" placeholder="https://" defaultValue={n.contacto?.sitioWeb ?? ''} className="campo mt-1" /></label>
            <label className="block text-sm font-medium">Facebook<input name="facebook" type="url" placeholder="https://facebook.com/..." defaultValue={n.contacto?.redesSociales?.find((u) => u.includes('facebook')) ?? ''} className="campo mt-1" /></label>
            <label className="block text-sm font-medium">Instagram u otra red<input name="instagram" type="url" placeholder="https://instagram.com/..." defaultValue={n.contacto?.redesSociales?.find((u) => !u.includes('facebook')) ?? ''} className="campo mt-1" /></label>
            <div className="flex flex-wrap gap-4 text-sm">
              {Object.entries(METODOS_PAGO).map(([k, v]) => (
                <label key={k} className="flex items-center gap-1.5"><input type="checkbox" name="pago" value={k} defaultChecked={n.metodosPagoAceptados?.includes(k)} /> {v}</label>
              ))}
            </div>
            <button className="boton w-full">Guardar cambios</button>
          </form>
          <PanelNegocio id={n.id} />
          <MisResenas id={n.id} />
        </section>
      ))}

      <details className="tarjeta mt-6 p-5">
        <summary className="cursor-pointer text-sm font-semibold">Cambiar mi clave</summary>
        <form action={cambiarClave} className="mt-4 space-y-3">
          <input name="actual" type="password" required placeholder="Clave actual" aria-label="Clave actual" autoComplete="current-password" className="campo" />
          <input name="nueva" type="password" required minLength={8} placeholder="Clave nueva (8 o más)" aria-label="Clave nueva" autoComplete="new-password" className="campo" />
          <button className="boton-suave">Cambiar</button>
        </form>
      </details>
    </main>
  );
}
