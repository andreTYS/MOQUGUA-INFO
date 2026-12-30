import type { Metadata } from 'next';
import { pedir } from '@/lib/datos';
import type { Premio } from './Juego';
import { Juegos } from './Juegos';

export const metadata: Metadata = { title: 'Trivia Moquegua' };
export const dynamic = 'force-dynamic';

export default async function TriviaPage() {
  const premios = await pedir<Premio[]>('/trivia/premios', []);
  return (
    <main className="contenedor max-w-xl py-5">
      <h1 className="mb-4 text-2xl font-semibold text-vino-900 md:text-3xl">Juega y gana</h1>
      <Juegos premios={premios} />
    </main>
  );
}
