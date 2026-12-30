import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_CONDICIONES } from '../condiciones/cookie';
import { FormularioRegistro } from './FormularioRegistro';

export const metadata = { title: 'Registra tu negocio — moquegua.info' };

export default async function RegistroProveedorPage() {
  // Primero se leen las condiciones del servicio.
  if (!(await cookies()).get(COOKIE_CONDICIONES)) redirect('/condiciones');
  return (
    <main className="mx-auto max-w-2xl px-4 py-6 md:py-12">
      <p className="rotulo">Gratis durante el lanzamiento</p>
      <h1 className="mt-2 text-4xl font-semibold text-vino-900">Registra tu negocio</h1>
      <p className="mt-2 text-neutral-600">Tu ficha se publica en el directorio después de una revisión.</p>
      <FormularioRegistro />
    </main>
  );
}
