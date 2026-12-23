import { notFound } from 'next/navigation';
import { apiFetch } from '@/lib/api';

interface Articulo {
  titulo: string;
  contenido: string;
  tipo: string;
  imagenPortadaUrl?: string;
}

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ArticuloPage({ params }: Props) {
  const { slug } = await params;

  let articulo: Articulo;
  try {
    articulo = await apiFetch<Articulo>(`/articulos/${slug}`);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <p className="text-xs uppercase tracking-wide text-emerald-700">{articulo!.tipo}</p>
      <h1 className="mt-1 text-3xl font-bold">{articulo!.titulo}</h1>
      <div className="prose prose-neutral mt-6 max-w-none whitespace-pre-line">{articulo!.contenido}</div>
    </main>
  );
}
