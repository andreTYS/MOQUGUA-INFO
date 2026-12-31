import { apiAdmin } from '@/lib/admin';
import { cambiar2fa, cambiarMiClave } from '../../acciones';
import { Activar } from './Activar';

export default async function SeguridadPage({ searchParams }: { searchParams: Promise<{ error?: string; aviso?: string; fallo?: string }> }) {
  const { error, aviso, fallo } = await searchParams;
  const { activo } = await apiAdmin<{ activo: boolean }>('/auth/2fa');
  return (
    <div className="max-w-md space-y-6">
      {aviso && <p role="status" className="rounded-xl bg-arena-100 p-3 text-sm">{aviso}</p>}
      {fallo && <p role="alert" className="text-sm text-red-700">{fallo}</p>}
      <form action={cambiarMiClave} className="tarjeta space-y-3 p-6">
        <h1 className="text-2xl font-semibold text-vino-900">Cambiar mi clave</h1>
        <input name="actual" type="password" required placeholder="Clave actual" aria-label="Clave actual" autoComplete="current-password" className="campo" />
        <input name="nueva" type="password" required minLength={10} placeholder="Clave nueva (10 o más)" aria-label="Clave nueva" autoComplete="new-password" className="campo" />
        <input name="repetida" type="password" required minLength={10} placeholder="Repite la clave nueva" aria-label="Repite la clave nueva" autoComplete="new-password" className="campo" />
        <button className="boton w-full">Cambiar clave</button>
      </form>
    <div className="tarjeta space-y-4 p-6">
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
    </div>
  );
}
