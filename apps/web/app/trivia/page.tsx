import type { Metadata } from 'next';
import { Juego } from './Juego';

export const metadata: Metadata = { title: 'Trivia Moquegua' };

export default function TriviaPage() {
  return (
    <main className="contenedor max-w-xl py-8">
      <h1 className="mb-5 text-3xl font-semibold text-vino-900">Conoce Moquegua</h1>
      <Juego />
    </main>
  );
}
