import { apiAdmin } from '@/lib/admin';

type Accion = { id: string; correo: string; accion: string; detalle?: string; creadoEn: string };

export default async function ClientesPage() {
  const acciones = await apiAdmin<Accion[]>('/admin/auditoria');
  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold text-vino-900">Clientes y negocios</h1>
        <p className="mt-1 text-sm text-neutral-600">Son datos personales: envía publicidad solo a quien la aceptó.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/admin/exportar/negocios" className="boton">Descargar negocios (Excel)</a>
          <a href="/admin/exportar/clientes" className="boton-suave">Descargar clientes que pidieron servicios</a>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-vino-900">Historial de acciones</h2>
        {acciones.length === 0 && <p className="mt-3 text-sm text-neutral-600">Todavía no hay acciones registradas.</p>}
        <ul className="mt-3 space-y-2 text-sm">
          {acciones.map((a) => (
            <li key={a.id} className="tarjeta p-3 break-all">
              <p className="font-semibold">{a.correo} · {new Date(a.creadoEn).toLocaleString('es-PE', { timeZone: 'America/Lima' })}</p>
              <p className="text-neutral-600">{a.accion} {a.detalle}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
