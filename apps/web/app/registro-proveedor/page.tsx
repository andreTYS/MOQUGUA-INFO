import { FormularioRegistro } from './FormularioRegistro';

export const metadata = { title: 'Registra tu negocio — moquegua.info' };

export default function RegistroProveedorPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <p className="rotulo">Gratis durante el lanzamiento</p>
      <h1 className="mt-2 text-4xl font-semibold text-vino-900">Registra tu negocio</h1>
      <p className="mt-2 text-neutral-600">Tu ficha se publica en el directorio después de una revisión.</p>
      <FormularioRegistro />
    </main>
  );
}
