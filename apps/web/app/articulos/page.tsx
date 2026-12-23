import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export const metadata = { title: 'Cultura e historia — moquegua.info' };

// Se genera en cada visita: al compilar la imagen la API todavía no existe.
export const dynamic = 'force-dynamic';

interface Resumen {
  slug: string;
  titulo: string;
  tipo: string;
  contenido: string;
}

export default async function ArticulosPage() {
  let articulos: Resumen[] = [];
  try {
    articulos = await apiFetch<Resumen[]>('/articulos');
  } catch {
    // Se muestra el aviso de lista vacía.
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-3xl font-extrabold text-vino-900">Cultura e historia</h1>
      <p className="mt-2 text-neutral-600">Historia, geografía, noticias y eventos de la región.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {articulos.map((a) => (
          <Link key={a.slug} href={`/articulos/${a.slug}`} className="rounded-2xl border border-arena-200 bg-white p-5 transition hover:border-vino-600 hover:shadow-lg">
            <p className="text-xs font-semibold tracking-wider text-sol-500 uppercase">{a.tipo}</p>
            <h2 className="mt-2 text-lg font-bold">{a.titulo}</h2>
            <p className="mt-2 line-clamp-3 text-sm text-neutral-600">{a.contenido}</p>
          </Link>
        ))}
        {articulos.length === 0 && <p className="text-neutral-500">Pronto publicaremos artículos.</p>}
      </div>
    </main>
  );
}
