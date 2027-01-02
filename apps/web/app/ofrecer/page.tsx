import type { Metadata } from 'next';
import Link from 'next/link';
import { AltaRapida } from './AltaRapida';

export const metadata: Metadata = { title: 'Publica tu servicio' };

export default function OfrecerPage() {
  return (
    <main className="contenedor max-w-md py-6">
      <h1 className="text-3xl font-semibold text-vino-900">Publica tu servicio</h1>
      <p className="mt-2 mb-4 text-sm text-neutral-600">Gratis. La gente te encuentra en el mapa y te escribe por WhatsApp.</p>
      <AltaRapida />
      <p className="mt-4 text-sm text-neutral-600">¿Ya tienes cuenta? <Link href="/mi-negocio" className="font-semibold text-vino-700">Completar mi ficha</Link></p>
      <p className="mt-1 text-sm text-neutral-600">¿Tienes un local o negocio? <Link href="/condiciones" className="font-semibold text-vino-700">Registro completo</Link></p>
    </main>
  );
}
