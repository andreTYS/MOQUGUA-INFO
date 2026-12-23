import Link from 'next/link';
import { apiAdmin } from '@/lib/admin';
import { TIPOS_ARTICULO, type Articulo } from '@/lib/datos';

export default async function ArticulosAdminPage() {
  const lista = await apiAdmin<(Articulo & { id: string; publicado: boolean })[]>('/admin/articulos');
  return (
    <main>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold text-vino-900">Artículos</h1>
        <Link href="/admin/articulos/nuevo" className="boton">Nuevo artículo</Link>
      </div>
      <ul className="tarjeta mt-6 divide-y divide-arena-200">
        {lista.map((a) => (
          <li key={a.id}>
            <Link href={`/admin/articulos/${a.id}`} className="flex justify-between gap-4 p-4 hover:bg-arena-100">
              <span><span className="font-semibold">{a.titulo}</span><span className="block text-xs text-neutral-500">{TIPOS_ARTICULO[a.tipo] ?? a.tipo}</span></span>
              <span className="text-sm text-neutral-500">{a.publicado ? 'Publicado' : 'Borrador'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
