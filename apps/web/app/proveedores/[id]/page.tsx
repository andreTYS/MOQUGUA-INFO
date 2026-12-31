import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BotonWhatsapp } from '@/components/BotonWhatsapp';
import { BadgeCheck, Globe, Bus, Navigation, Phone } from 'lucide-react';
import { Reservar } from '@/components/Reservar';
import { Resenas, type Resena } from '@/components/Resenas';
import { EstadoHorario } from '@/components/EstadoHorario';
import { ReportarDato } from '@/components/ReportarDato';
import { textoHorario } from '@/lib/horario';
import { Icono } from '@/components/Icono';
import { METODOS_PAGO, categoria, distrito, pedir, provincia, subcategoria, urlFoto, type Ficha } from '@/lib/datos';

export default async function FichaProveedorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await pedir<Ficha | null>(`/proveedores/${encodeURIComponent(id)}`, null);
  if (!p) notFound();
  const resenas = await pedir<Resena[]>(`/proveedores/${encodeURIComponent(id)}/resenas`, []);

  const lugar = [p.direccionReferencial, distrito(p.distritoSlug)?.nombre, provincia(p.provinciaSlug)?.nombre].filter(Boolean).join(', ');
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.razonSocialONombre}, ${lugar}, Moquegua, Perú`)}`;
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
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_340px]">
        <article className="tarjeta p-6 md:p-8">
          <div className="flex items-start gap-4">
            <span className="insignia h-14 w-14 md:h-16 md:w-16"><Icono nombre={p.categoriaSlug} className="h-8 w-8" /></span>
            <div>
              <EstadoHorario horario={p.horario} />
              <h1 className="text-2xl font-semibold text-vino-900 md:text-3xl">{p.razonSocialONombre}</h1>
              <p className="mt-1 text-sm font-medium text-sol-500">{subcategoria(p.subcategoriaSlug)?.nombre ?? categoria(p.categoriaSlug)?.nombre}</p>
              {p.selloVerificado && <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-olivo-600"><BadgeCheck className="h-4 w-4" aria-hidden="true" /> Proveedor verificado</p>}
            </div>
          </div>
          {!!p.galeriaUrls?.length && (
            <div className="-mx-6 mt-6 flex snap-x gap-3 overflow-x-auto px-6 md:mx-0 md:px-0">
              {p.galeriaUrls.map((foto, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={foto} src={urlFoto(foto)} alt={`Foto ${i + 1} de ${p.razonSocialONombre}`} className="h-52 w-[85%] shrink-0 snap-center rounded-2xl object-cover sm:w-72" />
              ))}
            </div>
          )}
          {p.descripcion && <p className="mt-6 leading-relaxed whitespace-pre-line">{p.descripcion}</p>}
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
          <dl className="mt-8 grid gap-5 border-t border-arena-200 pt-6 text-sm sm:grid-cols-2">
            <div><dt className="rotulo">Ubicación</dt><dd className="mt-1">{lugar}</dd></div>
            {(p.horario || p.horariosAtencion) && <div><dt className="rotulo">Horario</dt><dd className="mt-1">{p.horario && <span className="block">{textoHorario(p.horario)}</span>}{p.horariosAtencion}</dd></div>}
            {!!p.metodosPagoAceptados?.length && <div><dt className="rotulo">Medios de pago</dt><dd className="mt-1">{p.metodosPagoAceptados.map((m) => METODOS_PAGO[m] ?? m).join(' · ')}</dd></div>}
          </dl>
        </article>
        <aside className="tarjeta order-first space-y-3 p-5 lg:order-none lg:self-start lg:p-6">
          <h2 className="text-lg font-semibold">Contacto</h2>
          {p.contacto?.whatsapp && <BotonWhatsapp proveedorId={p.id} whatsapp={p.contacto.whatsapp} />}
          {p.contacto?.telefono && <a href={`tel:${p.contacto.telefono}`} className="boton-suave w-full"><Phone className="h-4 w-4" aria-hidden="true" /> Llamar</a>}
          {(p as { ubicacion?: { coordinates: [number, number] } | null }).ubicacion && (
            <Link href={`/transporte?destino=${(p as { ubicacion?: { coordinates: [number, number] } }).ubicacion!.coordinates.slice().reverse().join(',')}`} className="boton-suave w-full"><Bus className="h-4 w-4" aria-hidden="true" /> Llegar en combi</Link>
          )}
          <a href={mapa} target="_blank" rel="noopener noreferrer" className="boton-suave w-full"><Navigation className="h-4 w-4" aria-hidden="true" /> Cómo llegar</a>
          <a href={`https://waze.com/ul?q=${encodeURIComponent(lugar)}&navigate=yes`} target="_blank" rel="noopener noreferrer" className="boton-suave w-full"><Navigation className="h-4 w-4" aria-hidden="true" /> Abrir en Waze</a>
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
