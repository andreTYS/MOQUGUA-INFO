import { TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { apiAdmin } from '@/lib/admin';
import { provincia } from '@/lib/datos';
import { borrarContacto, crearContacto } from '../../acciones';

const CATEGORIAS = [['serenazgo', 'Serenazgo'], ['policia', 'Policía'], ['bomberos', 'Bomberos'], ['hospital', 'Hospital'], ['posta', 'Posta'], ['farmacia_de_turno', 'Farmacia de turno'], ['otro', 'Otro']];

interface Contacto { id: string; nombre: string; telefono: string; provinciaSlug: string }

export default async function EmergenciasAdminPage() {
  const lista = await apiAdmin<Contacto[]>('/admin/emergencias');
  return (
    <main>
      <h1 className="text-3xl font-semibold text-vino-900">Teléfonos de emergencia</h1>
      <p className="mt-1 text-sm text-neutral-600">Publica solo números que hayas comprobado llamando.</p>
      <form action={crearContacto} className="tarjeta mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input name="nombre" required minLength={3} placeholder="Nombre" aria-label="Nombre" className="campo" />
        <input name="telefono" required pattern="[0-9+\(\)\- ]{3,20}" placeholder="Teléfono" aria-label="Teléfono" className="campo" />
        <select name="categoria" aria-label="Categoría" className="campo">{CATEGORIAS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        <select name="provinciaSlug" aria-label="Provincia" className="campo">{TAXONOMIA_TERRITORIAL.map((p) => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}</select>
        <button className="boton">Agregar</button>
      </form>
      <ul className="tarjeta mt-4 divide-y divide-arena-200">
        {lista.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-4 p-4 text-sm">
            <span><span className="font-semibold">{c.nombre}</span> · {c.telefono}<span className="block text-xs text-neutral-500">{provincia(c.provinciaSlug)?.nombre}</span></span>
            <form action={borrarContacto}><input type="hidden" name="id" value={c.id} /><button className="font-semibold text-red-700">Eliminar</button></form>
          </li>
        ))}
        {lista.length === 0 && <li className="p-4 text-sm text-neutral-500">Todavía no hay contactos locales.</li>}
      </ul>
    </main>
  );
}
