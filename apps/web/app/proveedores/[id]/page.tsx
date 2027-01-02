import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BotonWhatsapp } from '@/components/BotonWhatsapp';
import { BadgeCheck, Globe, MapPin, Navigation, Phone } from 'lucide-react';
import { RutaGoogle } from '@/components/RutaGoogle';
import { Reservar } from '@/components/Reservar';
import { Resenas, type Resena } from '@/components/Resenas';
import { EstadoHorario } from '@/components/EstadoHorario';
import { ReportarDato } from '@/components/ReportarDato';
import { textoHorario } from '@/lib/horario';
import { Icono, colorCategoria } from '@/components/Icono';
import { METODOS_PAGO, categoria, distrito, pedir, provincia, subcategoria, urlFoto, type Ficha } from '@/lib/datos';

export default async function FichaProveedorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await pedir<Ficha | null>(`/proveedores/${encodeURIComponent(id)}`, null);
  if (!p) notFound();
  const resenas = await pedir<Resena[]>(`/proveedores/${encodeURIComponent(id)}/resenas`, []);

  const lugar = [p.direccionReferencial, distrito(p.distritoSlug)?.nombre, provincia(p.provinciaSlug)?.nombre].filter(Boolean).join(', ');
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.razonSocialONombre}, ${lugar}, Moquegua, Perú`)}`;
  const coordenadas = (p as { ubicacion?: { coordinates: [number, number] } | null }).ubicacion?.coordinates;
  const punto = coordenadas && { lat: coordenadas[1], lng: coordenadas[0] };
  const datosEstructurados = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: p.razonSocialONombre,
    description: p.descripcion ?? undefined,
    telephone: p.contacto?.telefono,
    address: { '@type': 'PostalAddress', streetAddress: p.direccionReferencial ?? undefined, addressLocality: distrito(p.distritoSlug)?.nombre, addressRegion: 'Moquegua', addressCountry: 'PE' },
  };

  return (
    <main className="contenedor py-10">
      {/* Se escapa "<" para que el texto del proveedor no pueda cerrar la etiqueta script. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, '\\u003c') }} />
      <nav className="text-sm text-neutral-500">
        <Link href="/directorio">Directorio</Link> / <Link href={`/directorio?categoriaSlug=${p.categoriaSlug}`}>{categoria(p.categoriaSlug)?.nombre}</Link>
      </nav>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px] lg:grid-rows-[auto_1fr] lg:gap-6">
        <header className="tarjeta overflow-hidden" style={colorCategoria(p.categoriaSlug)}>
          {p.galeriaUrls?.length ? (
            <div className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
              {p.galeriaUrls.map((foto, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={foto} src={urlFoto(foto)} alt={`Foto ${i + 1} de ${p.razonSocialONombre}`} className="h-56 w-full shrink-0 snap-center object-cover md:h-72" />
              ))}
            </div>
          ) : (
            <div className="banda-cat relative h-28 overflow-hidden md:h-36">
              <div className="absolute -right-3 -bottom-6 text-white/25"><Icono nombre={p.categoriaSlug} className="h-36 w-36" /></div>
            </div>
          )}
          <div className="relative px-5 pb-5 md:px-8">
            <span className="insignia-cat -mt-8 h-16 w-16 !rounded-3xl border-4 border-(--superficie)"><Icono nombre={p.categoriaSlug} className="h-8 w-8" /></span>
            <h1 className="mt-3 text-2xl font-semibold text-vino-900 md:text-3xl">{p.razonSocialONombre}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="etiqueta-cat">{subcategoria(p.subcategoriaSlug)?.nombre ?? categoria(p.categoriaSlug)?.nombre}</span>
              <EstadoHorario horario={p.horario} />
              {p.selloVerificado && <span className="flex items-center gap-1 text-sm font-semibold text-olivo-600"><BadgeCheck className="h-4 w-4" aria-hidden="true" /> Verificado</span>}
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-neutral-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {lugar}</p>
          </div>
        </header>
        <article className="tarjeta order-last p-5 md:p-8 lg:order-none lg:col-start-1">
          {p.descripcion && <p className=" leading-relaxed whitespace-pre-line">{p.descripcion}</p>}
          {!!p.servicios?.length && (
            <section className="mt-6">
              <h2 className="rotulo">Servicios y precios</h2>
              <ul className="mt-2 divide-y divide-arena-200 text-sm">
                {p.servicios.map((s, i) => (
                  <li key={i} className="flex justify-between gap-4 py-2"><span>{s.nombre}</span><span className="shrink-0 font-semibold">{s.precio}</span></li>
                ))}
              </ul>
            </section>
          )}
          {punto && (
            <section className="mt-6">
              <h2 className="rotulo mb-2">Cómo llegar</h2>
              <RutaGoogle destino={punto} nombre={p.razonSocialONombre} clave={process.env.GOOGLE_MAPS_KEY || undefined} />
            </section>
          )}
          <dl className="mt-8 grid gap-5 border-t border-arena-200 pt-6 text-sm sm:grid-cols-2">
            <div><dt className="rotulo">Ubicación</dt><dd className="mt-1">{lugar}</dd></div>
            {(p.horario || p.horariosAtencion) && <div><dt className="rotulo">Horario</dt><dd className="mt-1">{p.horario && <span className="block">{textoHorario(p.horario)}</span>}{p.horariosAtencion}</dd></div>}
            {!!p.metodosPagoAceptados?.length && <div><dt className="rotulo">Medios de pago</dt><dd className="mt-1">{p.metodosPagoAceptados.map((m) => METODOS_PAGO[m] ?? m).join(' · ')}</dd></div>}
          </dl>
        </article>
        <aside className="tarjeta space-y-3 p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:p-6">
          <h2 className="text-lg font-semibold">Contacto</h2>
          {p.contacto?.whatsapp && <BotonWhatsapp proveedorId={p.id} whatsapp={p.contacto.whatsapp} />}
          {p.contacto?.telefono && <a href={`tel:${p.contacto.telefono}`} className="boton-suave w-full"><Phone className="h-4 w-4" aria-hidden="true" /> Llamar</a>}
          {!punto && <a href={mapa} target="_blank" rel="noopener noreferrer" className="boton-suave w-full"><Navigation className="h-4 w-4" aria-hidden="true" /> Cómo llegar</a>}
          {[p.contacto?.sitioWeb, ...(p.contacto?.redesSociales ?? [])].filter((u) => u && /^https?:\/\//i.test(u)).map((u) => (
            <a key={u} href={u} target="_blank" rel="noopener noreferrer nofollow" className="boton-suave w-full"><Globe className="h-4 w-4" aria-hidden="true" /> {new URL(u!).hostname.replace(/^www\./, '')}</a>
          ))}
          <p className="pt-2 text-xs text-neutral-500">El acuerdo y el pago se hacen directamente con el proveedor.</p>
        </aside>
      </div>
      {p.reservas && <Reservar proveedorId={p.id} hoy={new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())} />}
      <ReportarDato proveedorId={p.id} />
      <Resenas proveedorId={p.id} lista={resenas} />
    </main>
  );
}
