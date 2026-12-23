import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { SelectorModo } from '@/components/SelectorModo';
import { BuscadorDirectorio } from '@/components/BuscadorDirectorio';
import { Paisaje } from '@/components/Paisaje';
import { TarjetaProveedor } from '@/components/TarjetaProveedor';
import { Icono } from '@/components/Icono';
import { COOKIE_MODO } from '@/lib/modo';
import { PAGINA_VACIA, TIPOS_ARTICULO, pedir, subcategoria, type Articulo, type Pagina } from '@/lib/datos';

const URGENTES = ['gasfiteria', 'electricidad', 'cerrajeria', 'farmacias', 'taxis-seguros', 'mecanicos', 'veterinarias', 'mercados'];
const EXPLORAR = ['bodegas-vitivinicolas', 'pisqueras', 'picanterias', 'hoteles', 'hospedajes', 'operadores-turisticos', 'guias-certificados', 'atractivos-naturales-y-culturales'];

// Rutas temáticas nombradas en el PRD (secc. 4.1 y 5). Las paradas y audio-guías son de Fase 4.
const RUTAS = [
  { nombre: 'Ruta del Vino y Pisco', texto: 'Bodegas y pisqueras de los valles.', href: '/directorio?subcategoriaSlug=bodegas-vitivinicolas', fondo: 'from-vino-700 to-vino-900' },
  { nombre: 'Ruta del Ticsani', texto: 'Volcán, altura y pueblos andinos.', href: '/mariscal-nieto/carumas', fondo: 'from-[#6b4a3a] to-[#2e1e17]' },
  { nombre: 'Playas de Ilo', texto: 'Puerto, malecón y litoral.', href: '/ilo/ilo', fondo: 'from-[#1d5c6f] to-[#0d2c38]' },
  { nombre: 'Centro histórico', texto: 'Patrimonio de la ciudad de Moquegua.', href: '/mariscal-nieto/moquegua', fondo: 'from-olivo-600 to-[#1f2e14]' },
];

export default async function HomePage() {
  const turista = (await cookies()).get(COOKIE_MODO)?.value === 'turista';
  const [articulos, recientes] = await Promise.all([
    pedir<Articulo[]>('/articulos', []),
    pedir<Pagina>(turista ? '/proveedores?categoriaSlug=turismo-y-hospitalidad&porPagina=3' : '/proveedores?porPagina=3', PAGINA_VACIA),
  ]);
  const foto = existsSync(join(process.cwd(), 'public/fotos/portada.jpg'))
    || existsSync(join(process.cwd(), 'apps/web/public/fotos/portada.jpg'));
  const accesos = (turista ? EXPLORAR : URGENTES).map((s) => subcategoria(s)).filter((s) => s !== undefined);

  const rutas = (
    <section id="rutas" className="contenedor scroll-mt-24">
      <Titulo rotulo="Para recorrer" titulo="Rutas de Moquegua" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {RUTAS.map((r) => (
          <Link key={r.nombre} href={r.href} className={`group flex min-h-56 flex-col justify-end rounded-2xl bg-gradient-to-br p-6 text-white ${r.fondo}`}>
            <h3 className="font-display text-xl font-semibold">{r.nombre}</h3>
            <p className="mt-1 text-sm opacity-80">{r.texto}</p>
            <span className="mt-4 flex items-center gap-2 text-sm font-semibold text-sol-300">
              Explorar <Icono nombre="flecha" className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );

  const categorias = (
    <section className="contenedor">
      <Titulo rotulo="Directorio" titulo="Todo lo que necesitas, por categoría" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIAS_PRINCIPALES.map((c) => (
          <Link key={c.slug} href={`/directorio?categoriaSlug=${c.slug}`} className="tarjeta-enlace flex items-start gap-4 p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-vino-50 text-vino-700">
              <Icono nombre={c.slug} className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-semibold">{c.nombre}</h3>
              <p className="mt-1 text-sm text-neutral-600">{c.subcategorias.slice(0, 3).map((s) => s.nombre).join(', ')} y más</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <main className="space-y-20">
      <section className="relative overflow-hidden bg-gradient-to-b from-vino-900 via-vino-700 to-[#a34a4f] text-white">
        {foto ? (
          <div className="absolute inset-0 bg-[url(/fotos/portada.jpg)] bg-cover bg-center"><div className="h-full w-full bg-vino-900/60" /></div>
        ) : (
          <Paisaje />
        )}
        <div className="contenedor relative flex flex-col items-center pt-14 pb-32 text-center md:pt-20 md:pb-44">
          <SelectorModo modoActual={turista ? 'turista' : 'local'} />
          <h1 className="mt-8 max-w-3xl text-4xl leading-tight font-semibold md:text-6xl">
            {turista ? 'Descubre Moquegua, del valle al mar' : 'Resuelve tu día en Moquegua'}
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/80 md:text-lg">
            {turista ? 'Bodegas, gastronomía, hospedaje, operadores y patrimonio de las tres provincias.' : 'Oficios, comercios y servicios cerca de ti, con contacto directo por WhatsApp.'}
          </p>
          <div className="mt-8 w-full max-w-3xl">
            <BuscadorDirectorio placeholder={turista ? 'Bodegas, hospedajes, restaurantes...' : 'Gasfitero, farmacia, mercado...'} />
          </div>
          <div className="mt-5 flex max-w-3xl flex-wrap justify-center gap-2">
            {accesos.map((s) => (
              <Link key={s.slug} href={`/directorio?subcategoriaSlug=${s.slug}`} className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm ring-1 ring-white/20 hover:bg-white hover:text-vino-900">
                {s.nombre}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {turista ? <>{rutas}{categorias}</> : categorias}

      {recientes.items.length > 0 && (
        <section className="contenedor">
          <Titulo rotulo="Recién publicados" titulo={turista ? 'Turismo y hospedaje' : 'Negocios de la región'} enlace={['/directorio', 'Ver directorio']} />
          <div className="mt-6 grid gap-3 lg:grid-cols-3">{recientes.items.map((p) => <TarjetaProveedor key={p.id} p={p} />)}</div>
        </section>
      )}

      {!turista && rutas}

      {articulos.length > 0 && (
        <section className="contenedor">
          <Titulo rotulo="Hub regional" titulo="Historia, geografía y cultura" enlace={['/articulos', 'Ver todo']} />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {articulos.slice(0, 4).map((a) => (
              <Link key={a.slug} href={`/articulos/${a.slug}`} className="tarjeta-enlace p-6">
                <p className="rotulo">{TIPOS_ARTICULO[a.tipo] ?? a.tipo}</p>
                <h3 className="mt-3 font-display text-xl font-semibold">{a.titulo}</h3>
                <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-neutral-600">{a.contenido}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="provincias" className="contenedor scroll-mt-24">
        <Titulo rotulo="Cobertura regional" titulo="3 provincias, todos sus distritos" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {TAXONOMIA_TERRITORIAL.map((p) => (
            <div key={p.slug} className="tarjeta p-6">
              <h3 className="font-display text-xl font-semibold text-vino-700">{p.nombre}</h3>
              <p className="text-xs text-neutral-500">{p.distritos.length} distritos</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.distritos.map((d) => (
                  <Link key={d.slug} href={`/${p.slug}/${d.slug}`} className="rounded-full bg-arena-100 px-3 py-1.5 text-sm hover:bg-vino-700 hover:text-white">{d.nombre}</Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="contenedor">
        <div className="grid gap-8 rounded-3xl bg-vino-700 p-8 text-white md:grid-cols-[1.3fr_1fr] md:p-12">
          <div>
            <h2 className="text-3xl font-semibold">¿Tienes un negocio u oficio?</h2>
            <p className="mt-3 max-w-lg text-white/80">Publica tu ficha gratis durante el lanzamiento y recibe contactos directos por WhatsApp.</p>
            <Link href="/registro-proveedor" className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-semibold text-vino-900 hover:bg-arena-100">Registrar gratis</Link>
          </div>
          <ol className="space-y-3 text-sm">
            {['Completa el formulario', 'Revisamos tu información', 'Apareces en el directorio'].map((t, i) => (
              <li key={t} className="flex items-center gap-3 rounded-xl bg-white/10 p-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sol-300 font-bold text-vino-900">{i + 1}</span>{t}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="contenedor">
        <Titulo rotulo="Próximamente" titulo="Lo que estamos preparando" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[['Reservas y pagos', 'Catas, tours y servicios con tarjeta, Yape o Plin.'], ['Juegos y cupones', 'Trivia de Moquegua y beneficios en comercios aliados.'], ['Asistente y audio-guías', 'Itinerarios a tu medida, también en inglés.']].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-dashed border-arena-200 p-6">
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-neutral-600">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Titulo({ rotulo, titulo, enlace }: { rotulo: string; titulo: string; enlace?: [string, string] }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="rotulo">{rotulo}</p>
        <h2 className="mt-2 text-2xl font-semibold text-vino-900 md:text-3xl">{titulo}</h2>
      </div>
      {enlace && <Link href={enlace[0]} className="text-sm font-semibold text-vino-600">{enlace[1]} →</Link>}
    </div>
  );
}
