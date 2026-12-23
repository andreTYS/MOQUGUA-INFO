import Link from 'next/link';
import { TIPOS_ARTICULO, pedir, type Articulo } from '@/lib/datos';

export const metadata = { title: 'Cultura e historia — moquegua.info' };

export default async function ArticulosPage({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  // searchParams hace la página dinámica: al compilar la imagen la API no existe.
  const { tipo } = await searchParams;
  const todos = await pedir<Articulo[]>('/articulos', []);
  const articulos = tipo ? todos.filter((a) => a.tipo === tipo) : todos;
  const chip = (activo: boolean) => `rounded-full px-4 py-2 text-sm font-medium ${activo ? 'bg-vino-700 text-white' : 'border border-arena-200 bg-white hover:border-vino-600'}`;

  return (
    <main className="contenedor py-12">
      <p className="rotulo">Hub regional</p>
      <h1 className="mt-2 text-4xl font-semibold text-vino-900">Cultura e historia</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/articulos" className={chip(!tipo)}>Todo</Link>
        {Object.entries(TIPOS_ARTICULO).map(([k, v]) => <Link key={k} href={`/articulos?tipo=${k}`} className={chip(tipo === k)}>{v}</Link>)}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {articulos.map((a) => (
          <Link key={a.slug} href={`/articulos/${a.slug}`} className="tarjeta-enlace p-6">
            <p className="rotulo">{TIPOS_ARTICULO[a.tipo] ?? a.tipo}</p>
            <h2 className="mt-3 text-xl font-semibold">{a.titulo}</h2>
            <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-neutral-600">{a.contenido}</p>
          </Link>
        ))}
      </div>
      {articulos.length === 0 && <p className="mt-4 text-neutral-500">Pronto publicaremos contenido en esta sección.</p>}
    </main>
  );
}
