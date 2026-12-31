import { apiAdmin } from '@/lib/admin';
import { borrarMiembro, cambiarMiembro, crearMiembro } from '../../acciones';

const ROLES = { super_admin: 'Administrador (todo)', operador: 'Operador (negocios y pedidos)', editor: 'Editor (contenido)', finanzas: 'Finanzas (cobros)' };

interface Miembro { id: string; nombre?: string; correo: string; rol: keyof typeof ROLES; totpActivo: boolean; yo: boolean }

const Opciones = () => Object.entries(ROLES).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>);

export default async function UsuariosPage({ searchParams }: { searchParams: Promise<{ aviso?: string; fallo?: string }> }) {
  const { aviso, fallo } = await searchParams;
  const lista = await apiAdmin<Miembro[]>('/admin/usuarios');
  return (
    <main className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold text-vino-900">Usuarios del panel</h1>
      {aviso && <p role="status" className="rounded-xl bg-arena-100 p-3 text-sm">{aviso}</p>}
      {fallo && <p role="alert" className="text-sm text-red-700">{fallo}</p>}

      <form action={crearMiembro} className="tarjeta grid gap-3 p-4 sm:grid-cols-2">
        <input name="nombre" required minLength={2} placeholder="Nombre" aria-label="Nombre" className="campo" />
        <input name="correo" type="email" required placeholder="Correo" aria-label="Correo" autoComplete="off" className="campo" />
        <select name="rol" defaultValue="operador" aria-label="Rol" className="campo"><Opciones /></select>
        <input name="clave" type="password" required minLength={10} placeholder="Clave (10 o más)" aria-label="Clave" autoComplete="new-password" className="campo" />
        <button className="boton sm:col-span-2">Agregar usuario</button>
      </form>

      <ul className="space-y-3">
        {lista.map((u) => (
          <li key={u.id} className="tarjeta p-4 text-sm">
            <p className="font-semibold break-all">{u.nombre ?? u.correo}{u.yo && ' (tú)'}</p>
            <p className="text-xs text-neutral-500 break-all">{u.correo} · {ROLES[u.rol]} · verificación en dos pasos {u.totpActivo ? 'activada' : 'sin activar'}</p>
            {!u.yo && (
              <details className="mt-2">
                <summary className="cursor-pointer font-semibold text-vino-700">Cambiar</summary>
                <form action={cambiarMiembro} className="mt-2 grid gap-2 sm:grid-cols-2">
                  <input type="hidden" name="id" value={u.id} />
                  <select name="rol" defaultValue={u.rol} aria-label={`Rol de ${u.correo}`} className="campo"><Opciones /></select>
                  <input name="clave" type="password" minLength={10} placeholder="Nueva clave (opcional)" aria-label={`Nueva clave de ${u.correo}`} autoComplete="new-password" className="campo" />
                  {u.totpActivo && <label className="flex gap-2 sm:col-span-2"><input type="checkbox" name="quitar2fa" /> Quitar la verificación en dos pasos</label>}
                  <button className="boton sm:col-span-2">Guardar</button>
                </form>
                <details className="mt-2">
                  <summary className="cursor-pointer text-red-700">Eliminar usuario</summary>
                  <form action={borrarMiembro} className="mt-2"><input type="hidden" name="id" value={u.id} /><button className="boton-suave">Sí, eliminar a {u.correo}</button></form>
                </details>
              </details>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
