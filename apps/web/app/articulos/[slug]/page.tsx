import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TIPOS_ARTICULO, distrito, pedir, type Articulo } from '@/lib/datos';

export default async function ArticuloPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await pedir<Articulo | null>(`/articulos/${encodeURIComponent(slug)}`, null);
  if (!a) notFound();

  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link href="/articulos" className="text-sm text-neutral-500">← Cultura e historia</Link>
      <p className="rotulo mt-8">{TIPOS_ARTICULO[a.tipo] ?? a.tipo}</p>
      <h1 className="mt-2 text-4xl font-semibold text-vino-900">{a.titulo}</h1>
      <div className="mt-6 text-lg leading-relaxed whitespace-pre-line">{a.contenido}</div>
      {a.provinciaSlug && a.distritoSlug && (
        <Link href={`/${a.provinciaSlug}/${a.distritoSlug}`} className="boton-suave mt-10">Conoce {distrito(a.distritoSlug)?.nombre}</Link>
      )}
    </main>
  );
}
