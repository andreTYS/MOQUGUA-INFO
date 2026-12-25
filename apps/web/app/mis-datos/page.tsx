import type { Metadata } from 'next';
import { Formulario } from './Formulario';

export const metadata: Metadata = { title: 'Mis datos personales' };

export default function MisDatosPage() {
  return (
    <main className="contenedor max-w-lg py-10">
      <h1 className="text-3xl font-semibold text-vino-900">Mis datos personales</h1>
      <p className="mt-2 text-neutral-600">Puedes pedir ver, corregir o borrar tus datos, o que dejemos de usarlos (Ley N° 29733).</p>
      <Formulario />
    </main>
  );
}
