import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarPlus } from 'lucide-react';
import { pedir, type Articulo } from '@/lib/datos';

export const metadata: Metadata = { title: 'Agenda de eventos' };
export const dynamic = 'force-dynamic';

type Evento = Articulo & { fechaEvento: string };

const fecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Lima' });
const compacta = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');

export default async function AgendaPage() {
  const eventos = await pedir<Evento[]>('/articulos/eventos/proximos', []);
  return (
    <main className="contenedor max-w-3xl py-8">
      <h1 className="text-3xl font-semibold text-vino-900">Agenda de Moquegua</h1>
      {eventos.length === 0 && <p className="mt-4 text-neutral-600">Todavía no hay eventos próximos publicados.</p>}
      <ul className="mt-6 space-y-3">
        {eventos.map((e) => {
          const inicio = new Date(e.fechaEvento);
          const fin = new Date(inicio.getTime() + 2 * 3600_000);
          const calendario = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.titulo)}&dates=${compacta(inicio)}/${compacta(fin)}`;
          return (
            <li key={e.slug} className="tarjeta p-5">
              <p className="rotulo">{fecha.format(inicio)}</p>
              <Link href={`/articulos/${e.slug}`} className="mt-1 block font-display text-xl font-semibold text-vino-900">{e.titulo}</Link>
              <a href={calendario} target="_blank" rel="noopener noreferrer" className="boton-suave mt-3"><CalendarPlus className="h-4 w-4" aria-hidden="true" /> Agregar a mi calendario</a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
