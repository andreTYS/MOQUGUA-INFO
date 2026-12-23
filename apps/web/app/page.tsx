import { cookies } from 'next/headers';
import Link from 'next/link';
import { SelectorModo } from '@/components/SelectorModo';
import { BuscadorDirectorio } from '@/components/BuscadorDirectorio';
import { COOKIE_MODO, esModoValido } from '@/lib/modo';

// Portal dual de entrada (PRD secc. 4.1): el modo elegido cambia qué se
// prioriza en la home, con persistencia en cookie.
export default async function HomePage() {
  const cookieStore = await cookies();
  const modoCookie = cookieStore.get(COOKIE_MODO)?.value;
  const modo = esModoValido(modoCookie) ? modoCookie : undefined;

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center gap-10 px-6 py-16 text-center">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-neutral-900">moquegua.info</h1>
        <p className="mt-2 text-neutral-600">
          El ecosistema digital de toda la región Moquegua: oficios, comercios, gastronomía, bodegas y
          turismo.
        </p>
      </div>

      <SelectorModo modoActual={modo} />

      <BuscadorDirectorio
        placeholder={
          modo === 'turista'
            ? 'Busca bodegas, hospedajes, rutas...'
            : 'Busca gasfitero, farmacia, mercado...'
        }
      />

      <div className="grid w-full gap-4 sm:grid-cols-3">
        <Link
          href="/directorio"
          className="rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-sm hover:shadow-md"
        >
          <h2 className="font-semibold">Directorio completo</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Oficios, comercio, gastronomía, transporte y más, por provincia y distrito.
          </p>
        </Link>
        <Link
          href="/articulos"
          className="rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-sm hover:shadow-md"
        >
          <h2 className="font-semibold">Hub cultural</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Historia, geografía, clima y noticias de cada rincón de Moquegua.
          </p>
        </Link>
        <Link
          href="/registro-proveedor"
          className="rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-sm hover:shadow-md"
        >
          <h2 className="font-semibold">Registra tu negocio</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Registro gratuito para oficios, comercios, bodegas y operadores turísticos.
          </p>
        </Link>
      </div>
    </main>
  );
}
