import { ingresar } from '../acciones';

export default async function IngresarPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="tarjeta mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-semibold text-vino-900">Administración</h1>
      <form action={ingresar} className="mt-6 space-y-4">
        <input name="correo" type="email" required autoComplete="username" placeholder="Correo" aria-label="Correo" className="campo" />
        <input name="password" type="password" required autoComplete="current-password" placeholder="Contraseña" aria-label="Contraseña" className="campo" />
        <input name="codigo" inputMode="numeric" autoComplete="one-time-code" placeholder="Código (solo si activaste dos pasos)" aria-label="Código de dos pasos" className="campo" />
        <button className="boton w-full">Ingresar</button>
        {error && <p className="text-sm text-red-700">{error === 'bloqueado' ? 'Demasiados intentos. Espera 15 minutos.' : 'Correo, contraseña o código incorrectos.'}</p>}
      </form>
    </main>
  );
}
