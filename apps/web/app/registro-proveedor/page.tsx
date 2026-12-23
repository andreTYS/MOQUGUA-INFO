import { FormularioRegistro } from './FormularioRegistro';

export const metadata = { title: 'Registra tu negocio — moquegua.info' };

export default function RegistroProveedorPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <h1 className="text-2xl font-bold">Registra tu negocio</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Registro gratuito durante el lanzamiento (PRD — Fase 1). Tu ficha quedará en revisión antes de
        publicarse en el directorio.
      </p>
      <FormularioRegistro />
    </main>
  );
}
