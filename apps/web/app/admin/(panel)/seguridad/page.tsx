import { apiAdmin } from '@/lib/admin';
import { cambiar2fa } from '../../acciones';
import { Activar } from './Activar';

export default async function SeguridadPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { activo } = await apiAdmin<{ activo: boolean }>('/auth/2fa');
  return (
    <div className="tarjeta max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-semibold text-vino-900">Verificación en dos pasos</h1>
      <p className="text-sm text-neutral-600">Además de la clave, se pide un código de tu celular.</p>
      {error && <p role="alert" className="text-sm text-red-700">Código incorrecto. Vuelve a intentarlo.</p>}
      {activo ? (
        <>
          <p className="font-semibold text-olivo-600">Está activada.</p>
          <form action={cambiar2fa} className="flex gap-2">
            <input name="codigo" required inputMode="numeric" pattern="[0-9]{6}" aria-label="Código" placeholder="Código" className="campo !w-32" />
            <button className="boton-suave">Desactivar</button>
          </form>
        </>
      ) : (
        <Activar confirmar={cambiar2fa} />
      )}
    </div>
  );
}
