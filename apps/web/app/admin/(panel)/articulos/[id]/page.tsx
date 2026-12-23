import { TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { apiAdmin } from '@/lib/admin';
import { TIPOS_ARTICULO, type Articulo } from '@/lib/datos';
import { guardarArticulo } from '../../../acciones';

export default async function EditarArticuloPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const nuevo = id === 'nuevo';
  const a = nuevo ? null : await apiAdmin<Articulo & { publicado: boolean; fechaEvento?: string | null }>(`/admin/articulos/${encodeURIComponent(id)}`);
  const zona = [a?.provinciaSlug, a?.distritoSlug].filter(Boolean).join('/');

  return (
    <main className="max-w-2xl">
      <h1 className="text-3xl font-semibold text-vino-900">{nuevo ? 'Nuevo artículo' : 'Editar artículo'}</h1>
      <form action={guardarArticulo} className="mt-6 space-y-4">
        <input type="hidden" name="id" value={nuevo ? '' : id} />
        <input name="titulo" required minLength={3} defaultValue={a?.titulo} placeholder="Título" aria-label="Título" className="campo" />
        <div className="grid gap-4 sm:grid-cols-2">
          <select name="tipo" defaultValue={a?.tipo ?? 'historia'} aria-label="Tipo" className="campo">
            {Object.entries(TIPOS_ARTICULO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="distrito" defaultValue={zona} aria-label="Zona" className="campo">
            <option value="">Toda la región</option>
            {TAXONOMIA_TERRITORIAL.map((p) => (
              <optgroup key={p.slug} label={p.nombre}>
                <option value={p.slug}>{p.nombre} (provincia)</option>
                {p.distritos.map((d) => <option key={d.slug} value={`${p.slug}/${d.slug}`}>{d.nombre}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <label className="block text-sm">Fecha y hora (solo para eventos de la Agenda)
          <input type="datetime-local" name="fechaEvento" defaultValue={a?.fechaEvento ? new Date(Date.parse(a.fechaEvento) - 5 * 3600_000).toISOString().slice(0, 16) : ''} className="campo mt-1" />
        </label>
        <textarea name="contenido" required minLength={10} rows={14} defaultValue={a?.contenido} placeholder="Contenido" aria-label="Contenido" className="campo" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="publicado" defaultChecked={a?.publicado ?? true} /> Publicado (visible en el sitio)</label>
        <button className="boton">Guardar</button>
      </form>
    </main>
  );
}
