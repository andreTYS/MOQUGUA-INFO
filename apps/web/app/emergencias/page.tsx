import { TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { Phone } from 'lucide-react';
import { pedir } from '@/lib/datos';

export const metadata = { title: 'Emergencias — moquegua.info' };
export const dynamic = 'force-dynamic';

const NACIONALES = [
  ['105', 'Policía Nacional'],
  ['116', 'Bomberos'],
  ['106', 'SAMU (urgencias médicas)'],
  ['100', 'Violencia familiar y sexual'],
  ['115', 'Defensa Civil'],
];

interface Contacto {
  id: string;
  nombre: string;
  telefono: string;
}

export default async function EmergenciasPage() {
  const locales = await Promise.all(TAXONOMIA_TERRITORIAL.map(async (p) => ({ p, lista: await pedir<Contacto[]>(`/emergencias/${p.slug}`, []) })));

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-4xl font-semibold text-vino-900">Emergencias</h1>
      <p className="mt-2 text-neutral-600">Líneas nacionales gratuitas. Toca un número para llamar.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {NACIONALES.map(([numero, nombre]) => (
          <a key={numero} href={`tel:${numero}`} className="tarjeta-enlace flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-700"><Phone className="h-5 w-5" aria-hidden="true" /></span>
            <span><span className="block font-display text-2xl font-bold">{numero}</span><span className="text-sm text-neutral-600">{nombre}</span></span>
          </a>
        ))}
      </div>
      {locales.filter((l) => l.lista.length > 0).map(({ p, lista }) => (
        <section key={p.slug} className="mt-10">
          <h2 className="text-2xl font-semibold">{p.nombre}</h2>
          <ul className="tarjeta mt-4 divide-y divide-arena-200">
            {lista.map((c) => (
              <li key={c.id} className="flex justify-between gap-4 p-4 text-sm"><span>{c.nombre}</span><a href={`tel:${c.telefono}`} className="font-semibold text-vino-700">{c.telefono}</a></li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
