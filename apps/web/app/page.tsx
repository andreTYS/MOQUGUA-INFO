import { Clima } from '@/components/Clima';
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
import { CalendarDays, Gamepad2, Map as MapaIcono, ArrowRight, Grape, Landmark, Mountain, Waves } from 'lucide-react';
import { COOKIE_MODO } from '@/lib/modo';
import { PAGINA_VACIA, TIPOS_ARTICULO, pedir, subcategoria, type Articulo, type Pagina } from '@/lib/datos';

const URGENTES = ['gasfiteria', 'electricidad', 'cerrajeria', 'farmacias', 'taxis-seguros', 'mecanicos', 'veterinarias', 'mercados'];
const EXPLORAR = ['bodegas-vitivinicolas', 'pisqueras', 'picanterias', 'hoteles', 'hospedajes', 'operadores-turisticos', 'guias-certificados', 'atractivos-naturales-y-culturales'];

// Rutas temáticas nombradas en el PRD (secc. 4.1 y 5). Las paradas y audio-guías son de Fase 4.
const RUTAS = [
  { nombre: 'Ruta del Vino y Pisco', Dibujo: Grape, texto: 'Bodegas y pisqueras de los valles.', href: '/directorio?subcategoriaSlug=bodegas-vitivinicolas', fondo: 'from-vino-700 to-vino-900' },
  { nombre: 'Ruta del Ticsani', Dibujo: Mountain, texto: 'Volcán, altura y pueblos andinos.', href: '/mariscal-nieto/carumas', fondo: 'from-[#6b4a3a] to-[#2e1e17]' },
  { nombre: 'Playas de Ilo', Dibujo: Waves, texto: 'Puerto, malecón y litoral.', href: '/ilo/ilo', fondo: 'from-[#1d5c6f] to-[#0d2c38]' },
  { nombre: 'Centro histórico', Dibujo: Landmark, texto: 'Patrimonio de la ciudad de Moquegua.', href: '/mariscal-nieto/moquegua', fondo: 'from-olivo-600 to-[#1f2e14]' },
];

export default async function HomePage() {
  const turista = (await cookies()).get(COOKIE_MODO)?.value === 'turista';
  const [articulos, recientes] = await Promise.all([
    pedir<Articulo[]>('/articulos', []),
    pedir<Pagina>(turista ? '/proveedores?categoriaSlug=turismo-y-hospitalidad&porPagina=6' : '/proveedores?porPagina=6', PAGINA_VACIA),
  ]);
  const foto = existsSync(join(process.cwd(), 'public/fotos/portada.jpg'))
    || existsSync(join(process.cwd(), 'apps/web/public/fotos/portada.jpg'));
  const accesos = (turista ? EXPLORAR : URGENTES).map((s) => subcategoria(s)).filter((s) => s !== undefined);

  const rutas = (
    <section id="rutas" className="contenedor scroll-mt-24">
      <Titulo rotulo="Para recorrer" titulo="Rutas de Moquegua" />
      <div className="carrusel mt-6 sm:grid-cols-2 lg:grid-cols-4">
        {RUTAS.map((r) => (
          <Link key={r.nombre} href={r.href} className={`group relative flex min-h-52 flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white ${r.fondo}`}>
            <r.Dibujo className="absolute -top-4 -right-4 h-32 w-32 text-white/10" strokeWidth={1.25} aria-hidden="true" />
            <span className="mb-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20"><r.Dibujo className="h-5 w-5" aria-hidden="true" /></span>
            <h3 className="mt-6 font-display text-xl font-semibold">{r.nombre}</h3>
            <p className="mt-1 text-sm opacity-80">{r.texto}</p>
            <span className="mt-4 flex items-center gap-2 text-sm font-semibold text-sol-300">
              Explorar <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );

  const categorias = (
    <section className="contenedor">
      <Titulo rotulo="Directorio" titulo="Todo lo que necesitas, por categoría" />
      <Link href="/categorias" className="mt-2 inline-block text-sm font-semibold text-vino-600">Ver todas las categorías →</Link>
      <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {CATEGORIAS_PRINCIPALES.map((c) => (
          <Link key={c.slug} href={`/directorio?categoriaSlug=${c.slug}`} className="tarjeta-enlace flex flex-col items-center gap-2.5 px-2 py-4 text-center sm:flex-row sm:items-start sm:gap-4 sm:p-5 sm:text-left">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-vino-600 to-vino-900 text-white shadow-md shadow-vino-900/20">
              <Icono nombre={c.slug} className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-[11px] leading-tight font-semibold sm:text-base">{c.nombre}</span>
              <span className="mt-1 hidden text-sm text-neutral-600 sm:block">{c.subcategorias.slice(0, 3).map((s) => s.nombre).join(', ')} y más</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <main className="space-y-14 md:space-y-20">
      <section className="relative overflow-hidden bg-gradient-to-b from-vino-900 via-vino-700 to-[#a34a4f] text-white">
        {foto ? (
          <div className="absolute inset-0 bg-[url(/fotos/portada.jpg)] bg-cover bg-center"><div className="h-full w-full bg-vino-900/60" /></div>
        ) : (
          <Paisaje />
        )}
        <div className="contenedor relative flex flex-col items-center pt-8 pb-16 text-center md:pt-20 md:pb-44">
          <SelectorModo modoActual={turista ? 'turista' : 'local'} />
          <h1 className="mt-6 max-w-3xl text-[2rem] md:mt-8 leading-tight font-semibold md:text-6xl">
            {turista ? 'Descubre Moquegua, del valle al mar' : 'Resuelve tu día en Moquegua'}
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/80 md:text-lg">
            {turista ? 'Bodegas, gastronomía, hospedaje, operadores y patrimonio de las tres provincias.' : 'Oficios, comercios y servicios cerca de ti, con contacto directo por WhatsApp.'}
          </p>
          <div className="mt-8 w-full max-w-3xl">
            <BuscadorDirectorio placeholder={turista ? 'Bodegas, hospedajes, restaurantes...' : 'Gasfitero, farmacia, mercado...'} />
          </div>
          <div className="-mx-5 mt-4 flex self-stretch overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-auto md:max-w-3xl md:flex-wrap md:justify-center md:self-center md:overflow-visible gap-2">
            {accesos.map((s) => (
              <Link key={s.slug} href={`/directorio?subcategoriaSlug=${s.slug}`} className="shrink-0 rounded-full bg-white/10 px-3.5 py-1.5 text-sm ring-1 ring-white/20 hover:bg-white hover:text-vino-900">
                {s.nombre}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="contenedor">
        <Link href="/solicitar" className="tarjeta-enlace flex items-center justify-between gap-4 p-5">
          <span>
            <span className="block font-semibold text-vino-900">¿No encuentras lo que buscas?</span>
            <span className="text-sm text-neutral-600">Pide un servicio y te contactan por WhatsApp.</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-vino-700" aria-hidden="true" />
        </Link>
      </div>

      <nav aria-label="Explora" className="contenedor grid grid-cols-3 gap-2.5 md:gap-4">
        {([['/mapa', 'Mapa', MapaIcono], ['/agenda', 'Agenda', CalendarDays], ['/trivia', 'Trivia', Gamepad2]] as const).map(([href, texto, Dibujo]) => (
          <Link key={href} href={href} className="tarjeta-enlace flex flex-col items-center gap-2 p-4 text-sm font-semibold md:flex-row md:justify-center">
            <Dibujo className="h-6 w-6 text-vino-700" strokeWidth={1.75} aria-hidden="true" /> {texto}
          </Link>
        ))}
      </nav>

      <section className="contenedor empty:hidden"><Clima lugares={[['moquegua', 'Moquegua'], ['ilo', 'Ilo'], ['omate', 'Omate']]} /></section>

      {turista ? <>{rutas}{categorias}</> : categorias}

      {recientes.items.length > 0 && (
        <section className="contenedor">
          <Titulo rotulo="Recién publicados" titulo={turista ? 'Turismo y hospedaje' : 'Negocios de la región'} enlace={['/directorio', 'Ver directorio']} />
          <div className="carrusel mt-6 lg:grid-cols-3">{recientes.items.map((p) => <TarjetaProveedor key={p.id} p={p} />)}</div>
        </section>
      )}

      {!turista && rutas}

      {articulos.length > 0 && (
        <section className="contenedor">
          <Titulo rotulo="Hub regional" titulo="Historia, geografía y cultura" enlace={['/articulos', 'Ver todo']} />
          <div className="carrusel mt-6 sm:grid-cols-2 lg:grid-cols-4">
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
