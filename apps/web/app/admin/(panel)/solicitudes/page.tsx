import { apiAdmin } from '@/lib/admin';
import { distrito, subcategoria } from '@/lib/datos';
import { atenderSolicitud, borrarSolicitud } from '../../acciones';

interface Solicitud {
  id: string;
  nombre: string;
  whatsapp: string;
  subcategoriaSlug: string;
  distritoSlug: string;
  descripcion: string;
  estado: 'nueva' | 'atendida';
  publico: boolean;
  propuestas: number;
  creadoEn: string;
  sugeridos: { id: string; nombre: string; whatsapp: string | null }[];
}

const numero = (n: string) => {
  const d = n.replace(/\D/g, '');
  return d.length === 9 ? `51${d}` : d;
};

export default async function SolicitudesPage() {
  const lista = await apiAdmin<Solicitud[]>('/admin/solicitudes');
  return (
    <main className="max-w-2xl">
      <h1 className="text-3xl font-semibold text-vino-900">Pedidos de servicio</h1>
      {lista.length === 0 && <p className="mt-4 text-neutral-600">Todavía no hay pedidos.</p>}
      <ul className="mt-6 space-y-3">
        {lista.map((s) => {
          const mensaje = `Hola, te escribimos de moquegua.info. ${s.nombre} pide ${subcategoria(s.subcategoriaSlug)?.nombre} en ${distrito(s.distritoSlug)?.nombre}: "${s.descripcion}". ${s.publico ? `Envía tu precio en ${process.env.SITE_URL ?? 'https://moquegua.info'}/mi-negocio` : `Si puedes atenderlo, escríbele al ${s.whatsapp}.`}`;
          return (
            <li key={s.id} className={`tarjeta p-4 ${s.estado === 'atendida' ? 'opacity-60' : ''}`}>
              <p className="rotulo">{s.estado} · {new Date(s.creadoEn).toLocaleString('es-PE', { timeZone: 'America/Lima' })}</p>
              <p className="mt-1 font-semibold">{subcategoria(s.subcategoriaSlug)?.nombre} en {distrito(s.distritoSlug)?.nombre}</p>
              <p className="mt-1 text-sm whitespace-pre-line">{s.descripcion}</p>
              <p className="mt-2 text-sm text-neutral-600">{s.nombre} · <a className="underline" href={`https://wa.me/${numero(s.whatsapp)}`} target="_blank" rel="noopener noreferrer">{s.whatsapp}</a></p>
              <div className="mt-3 border-t border-arena-200 pt-3 text-sm">
                {s.publico && <p className="mb-2 text-neutral-600">Propuestas recibidas: {s.propuestas}. El cliente elige.</p>}
                <p className="font-semibold">Enviar a:</p>
                {s.sugeridos.length === 0 && <p className="text-neutral-500">No hay negocios de este servicio en la provincia.</p>}
                <ul className="mt-1 space-y-2">
                  {s.sugeridos.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3">
                      <span>{p.nombre}</span>
                      {p.whatsapp ? (
                        <a className="boton-suave !py-1.5" href={`https://wa.me/${numero(p.whatsapp)}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                      ) : <span className="text-neutral-500">sin WhatsApp</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 flex gap-2">
                {s.estado === 'nueva' && (
                  <form action={atenderSolicitud}><input type="hidden" name="id" value={s.id} /><button className="boton !py-2">Marcar atendida</button></form>
                )}
                <form action={borrarSolicitud}><input type="hidden" name="id" value={s.id} /><button className="boton-suave !py-2">Eliminar</button></form>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
