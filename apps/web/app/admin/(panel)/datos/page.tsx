import { apiAdmin } from '@/lib/admin';
import { atender } from '../../acciones';

type Reporte = { id: string; proveedorId: string; negocio: string; motivo: string; detalle?: string };
type Arco = { id: string; nombre?: string; contacto?: string; tipo: string; detalle?: string; estado: string; creadoEn: string };

const MOTIVOS: Record<string, string> = { cerrado: 'Cerró o no existe', telefono: 'Teléfono no funciona', direccion: 'Dirección mal', horario: 'Horario mal', otro: 'Otro' };
const TIPOS: Record<string, string> = { acceso: 'Acceso', rectificacion: 'Rectificación', cancelacion: 'Borrado', oposicion: 'Oposición / baja' };

function Atendido({ id, tipo }: { id: string; tipo: 'reportes' | 'arco' }) {
  return (
    <form action={atender}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="tipo" value={tipo} />
      <button className="boton-suave !py-2">Marcar atendido</button>
    </form>
  );
}

export default async function AvisosPage() {
  const [reportes, arco] = await Promise.all([apiAdmin<Reporte[]>('/admin/reportes'), apiAdmin<Arco[]>('/admin/arco')]);
  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold text-vino-900">Datos reportados como desactualizados</h1>
        {reportes.length === 0 && <p className="mt-3 text-sm text-neutral-600">No hay avisos pendientes.</p>}
        {reportes.map((r) => (
          <div key={r.id} className="tarjeta mt-3 flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div><a href={`/proveedores/${r.proveedorId}`} className="font-semibold text-vino-700">{r.negocio}</a><p>{MOTIVOS[r.motivo] ?? r.motivo}{r.detalle && `: ${r.detalle}`}</p></div>
            <Atendido id={r.id} tipo="reportes" />
          </div>
        ))}
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Solicitudes de datos personales</h2>
        <p className="mt-1 text-sm text-neutral-600">La ley da plazos para responder (desde 8 días hábiles). Confirma la identidad antes de entregar o borrar datos.</p>
        {arco.length === 0 && <p className="mt-3 text-sm text-neutral-600">No hay solicitudes.</p>}
        {arco.map((s) => (
          <div key={s.id} className="tarjeta mt-3 flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div>
              <p className="font-semibold">{TIPOS[s.tipo] ?? s.tipo} · {s.nombre}</p>
              <p>{s.contacto} · {new Date(s.creadoEn).toLocaleDateString('es-PE', { timeZone: 'America/Lima' })}</p>
              {s.detalle && <p className="text-neutral-600">{s.detalle}</p>}
            </div>
            {s.estado === 'pendiente' ? <Atendido id={s.id} tipo="arco" /> : <span className="text-neutral-500">Atendida</span>}
          </div>
        ))}
      </section>
    </div>
  );
}
