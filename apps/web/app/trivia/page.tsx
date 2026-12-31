import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Gift } from 'lucide-react';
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
      <Link href="/puntos" className="tarjeta-enlace mb-4 flex items-center gap-3 p-4">
        <span className="insignia h-11 w-11"><Gift className="h-5 w-5" aria-hidden="true" /></span>
        <span className="flex-1"><span className="block text-sm font-semibold">Puntos y cupones</span><span className="block text-xs text-neutral-500">Ruleta, raspa y gana, ranking y premios</span></span>
        <ChevronRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
      </Link>
      <Juegos premios={premios} />
    </main>
  );
}
