import type { Metadata } from 'next';
import Link from 'next/link';
import { Formulario } from './Formulario';
import { MisPedidos } from './MisPedidos';

export const metadata: Metadata = { title: 'Pide un servicio' };

export default async function SolicitarPage({ searchParams }: { searchParams: Promise<{ servicio?: string }> }) {
  const { servicio } = await searchParams;
  return (
    <main className="contenedor max-w-2xl py-8">
      <h1 className="text-3xl font-semibold text-vino-900">Pide un servicio</h1>
      <p className="mt-2 mb-5 text-neutral-600">Gratis y sin cuenta. Los proveedores te envían su precio y tú eliges. Tu número solo lo recibe el elegido.</p>
      <MisPedidos />
      <Formulario subcategoria={servicio} />
      <div className="tarjeta mt-5 p-5 text-sm">
        <p className="font-semibold">¿Ofreces un servicio?</p>
        <p className="mt-1 text-neutral-600">Regístrate, mira lo que la gente pide en tu provincia y envía tu precio.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link href="/condiciones" className="boton">Registrar mi servicio</Link>
          <Link href="/mi-negocio" className="boton-suave">Ver pedidos</Link>
        </div>
      </div>
    </main>
  );
}
