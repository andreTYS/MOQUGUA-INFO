import Link from 'next/link';
import { apiAdmin } from '@/lib/admin';
import { distrito, subcategoria, categoria, type Ficha } from '@/lib/datos';
import { borrarFotoAdmin, moderar } from '../../acciones';
import { urlFoto } from '@/lib/datos';
import { DarAcceso } from './DarAcceso';

type FichaAdmin = Ficha & { rucODni?: string; clicsWhatsapp: number; visitasPerfil: number };

const ESTADOS = [['pendiente', 'Por aprobar'], ['aprobado', 'Publicados'], ['suspendido', 'Suspendidos'], ['rechazado', 'Rechazados']];

export default async function NegociosPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const estado = (await searchParams).estado ?? 'pendiente';
  const lista = await apiAdmin<FichaAdmin[]>(`/admin/proveedores?estado=${encodeURIComponent(estado)}`);

  return (
    <main>
      <h1 className="text-3xl font-semibold text-vino-900">Negocios</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {ESTADOS.map(([v, t]) => (
          <Link key={v} href={`/admin/negocios?estado=${v}`} className={`rounded-full px-4 py-1.5 text-sm ${v === estado ? 'bg-vino-700 text-white' : 'border border-arena-200 bg-white'}`}>{t}</Link>
        ))}
      </div>
      <ul className="mt-6 space-y-3">
        {lista.map((p) => (
          <li key={p.id} className="tarjeta p-5">
            <div className="flex flex-wrap justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold">{p.razonSocialONombre} {p.selloVerificado && <span className="text-sm text-olivo-600">✓ Verificado</span>}</p>
                <p className="text-sm text-sol-500">{subcategoria(p.subcategoriaSlug)?.nombre ?? categoria(p.categoriaSlug)?.nombre} · {distrito(p.distritoSlug)?.nombre}</p>
                {p.descripcion && <p className="mt-2 max-w-xl text-sm">{p.descripcion}</p>}
                <p className="mt-2 text-xs text-neutral-500">
                  WhatsApp: {p.contacto?.whatsapp ?? '—'} · Teléfono: {p.contacto?.telefono ?? '—'} · RUC/DNI: {p.rucODni ?? '—'} · {p.visitasPerfil} visitas · {p.clicsWhatsapp} clics
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.galeriaUrls?.map((foto) => (
                    <form key={foto} action={borrarFotoAdmin} className="text-center text-xs">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="foto" value={foto} />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={urlFoto(foto)} alt="Foto del negocio" className="h-20 w-20 rounded-xl object-cover" />
                      <button className="mt-1 font-semibold text-red-700">Quitar</button>
                    </form>
                  ))}
                </div>
                <DarAcceso id={p.id} />
              </div>
              <div className="flex flex-wrap items-start gap-2">
                {estado !== 'aprobado' && <Accion id={p.id} estado="aprobado" texto={estado === 'pendiente' ? 'Aprobar' : 'Publicar'} principal />}
                {estado === 'pendiente' && <Accion id={p.id} estado="rechazado" texto="Rechazar" />}
                {estado === 'aprobado' && (
                  <>
                    <form action={moderar}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="selloVerificado" value={String(!p.selloVerificado)} />
                      <button className="boton-suave !py-2">{p.selloVerificado ? 'Quitar sello' : 'Dar sello verificado'}</button>
                    </form>
                    <Accion id={p.id} estado="suspendido" texto="Suspender" />
                  </>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {lista.length === 0 && <p className="mt-6 text-neutral-500">No hay negocios en esta lista.</p>}
    </main>
  );
}

function Accion({ id, estado, texto, principal }: { id: string; estado: string; texto: string; principal?: boolean }) {
  return (
    <form action={moderar}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="estado" value={estado} />
      <button className={principal ? 'boton !py-2' : 'boton-suave !py-2'}>{texto}</button>
    </form>
  );
}
