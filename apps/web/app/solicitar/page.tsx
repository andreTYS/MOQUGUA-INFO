import type { Metadata } from 'next';
import { Formulario } from './Formulario';

export const metadata: Metadata = { title: 'Pide un servicio' };

export default async function SolicitarPage({ searchParams }: { searchParams: Promise<{ servicio?: string }> }) {
  const { servicio } = await searchParams;
  return (
    <main className="contenedor max-w-2xl py-8">
      <h1 className="text-3xl font-semibold text-vino-900">Pide un servicio</h1>
      <p className="mt-2 mb-5 text-neutral-600">Gratis y sin cuenta. Tu número no se publica.</p>
      <Formulario subcategoria={servicio} />
    </main>
  );
}
