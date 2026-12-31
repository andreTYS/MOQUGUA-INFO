import type { Metadata } from 'next';
import Link from 'next/link';
import { ingresar } from '../acciones';

export const metadata: Metadata = { title: 'Mi negocio', robots: { index: false } };

export default async function IngresarPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="contenedor max-w-md py-10">
      <form action={ingresar} className="tarjeta space-y-4 p-6">
        <h1 className="text-2xl font-semibold text-vino-900">Mi negocio</h1>
        <input name="correo" required placeholder="WhatsApp o correo" aria-label="WhatsApp o correo" autoComplete="username" className="campo" />
        <input name="password" type="password" required placeholder="Clave" aria-label="Clave" autoComplete="current-password" className="campo" />
        <button className="boton w-full">Ingresar</button>
        {error && <p role="alert" className="text-sm text-red-700">{error === 'bloqueado' ? 'Demasiados intentos. Espera 15 minutos.' : 'Datos incorrectos.'}</p>}
        <p className="text-sm text-neutral-600">¿Ofreces servicios? <Link href="/ofrecer" className="font-semibold text-vino-700">Regístrate en un minuto</Link>. ¿Tienes un local? <Link href="/registro-proveedor" className="font-semibold text-vino-700">Registra tu negocio</Link>. Si ya está publicado o olvidaste tu clave, pídela al equipo de moquegua.info.</p>
      </form>
    </main>
  );
}
