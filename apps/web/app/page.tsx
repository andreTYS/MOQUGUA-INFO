import { cookies } from 'next/headers';
import Link from 'next/link';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { SelectorModo } from '@/components/SelectorModo';
import { BuscadorDirectorio } from '@/components/BuscadorDirectorio';
import { Paisaje } from '@/components/Paisaje';
import { ICONOS_CATEGORIA } from '@/lib/categorias';
import { COOKIE_MODO, esModoValido } from '@/lib/modo';
import { apiFetch } from '@/lib/api';

interface Resumen {
  slug: string;
  titulo: string;
  tipo: string;
  contenido: string;
}

// Portal dual de entrada (PRD secc. 4.1): el modo elegido cambia qué se
// prioriza en la home, con persistencia en cookie.
export default async function HomePage() {
  const cookieStore = await cookies();
  const modoCookie = cookieStore.get(COOKIE_MODO)?.value;
  const modo = esModoValido(modoCookie) ? modoCookie : undefined;

  let articulos: Resumen[] = [];
  try {
    articulos = await apiFetch<Resumen[]>('/articulos');
  } catch {
    // Sin API, la portada se muestra igual, sin artículos.
  }

  // El turista ve primero turismo y gastronomía.
  const prioridad = modo === 'turista' ? ['turismo-y-hospitalidad', 'gastronomia-y-bebidas'] : [];
  const categorias = [...CATEGORIAS_PRINCIPALES].sort(
    (a, b) => Number(prioridad.includes(b.slug)) - Number(prioridad.includes(a.slug)),
  );

  return (
    <main>
      <section className="bg-gradient-to-b from-arena-200 via-arena-100 to-arena-100">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 pt-14 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-vino-900 md:text-6xl">
            Todo Moquegua en un solo lugar
          </h1>
          <p className="text-lg text-vino-900/80">
            Encuentra oficios, comercios, gastronomía, bodegas y turismo en toda la región.
          </p>
          <SelectorModo modoActual={modo} />
          <BuscadorDirectorio
            placeholder={modo === 'turista' ? 'Busca bodegas, hospedajes, rutas...' : 'Busca gasfitero, farmacia, mercado...'}
          />
        </div>
        <Paisaje />
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-5 pt-10">
        <section>
          <h2 className="text-2xl font-bold text-vino-900">¿Qué estás buscando?</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
            {categorias.map((c) => (
              <Link
                key={c.slug}
                href={`/directorio?categoriaSlug=${c.slug}`}
                className="rounded-2xl border border-arena-200 bg-white p-5 transition hover:-translate-y-1 hover:border-vino-600 hover:shadow-lg"
              >
                <span className="text-3xl">{ICONOS_CATEGORIA[c.slug]}</span>
                <h3 className="mt-3 font-bold">{c.nombre}</h3>
                <p className="mt-1 text-sm text-neutral-600">
                  {c.subcategorias.slice(0, 3).map((s) => s.nombre).join(' · ')}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {articulos.length > 0 && (
          <section>
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-bold text-vino-900">Descubre Moquegua</h2>
              <Link href="/articulos" className="text-sm font-semibold text-vino-600">Ver todo →</Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {articulos.slice(0, 4).map((a) => (
                <Link key={a.slug} href={`/articulos/${a.slug}`} className="rounded-2xl bg-vino-700 p-5 text-white transition hover:bg-vino-900">
                  <p className="text-xs font-semibold tracking-wider text-sol-300 uppercase">{a.tipo}</p>
                  <h3 className="mt-2 text-lg font-bold">{a.titulo}</h3>
                  <p className="mt-2 line-clamp-3 text-sm opacity-85">{a.contenido}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section id="provincias" className="scroll-mt-24">
          <h2 className="text-2xl font-bold text-vino-900">Provincias y distritos</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {TAXONOMIA_TERRITORIAL.map((p) => (
              <div key={p.slug} className="rounded-2xl border border-arena-200 bg-white p-5">
                <h3 className="font-bold text-olivo-600">{p.nombre}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.distritos.map((d) => (
                    <Link key={d.slug} href={`/${p.slug}/${d.slug}`} className="rounded-full bg-arena-100 px-3 py-1 text-sm hover:bg-vino-700 hover:text-white">
                      {d.nombre}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
