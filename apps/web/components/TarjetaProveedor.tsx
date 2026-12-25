import { EstadoHorario } from '@/components/EstadoHorario';
import Link from 'next/link';
import { categoria, distrito, subcategoria, urlFoto, type Ficha } from '@/lib/datos';
import { BadgeCheck, ChevronRight, MapPin } from 'lucide-react';
import { Icono } from './Icono';

export function TarjetaProveedor({ p }: { p: Ficha }) {
  return (
    <Link href={`/proveedores/${p.id}`} className="tarjeta-enlace flex items-start gap-3.5 p-4 md:p-5">
      {p.galeriaUrls?.[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={urlFoto(p.galeriaUrls[0])} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
      ) : (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-vino-50 text-vino-700 ring-1 ring-vino-100">
          <Icono nombre={p.categoriaSlug} className="h-6 w-6" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <EstadoHorario horario={p.horario} />
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{p.razonSocialONombre}</h3>
          {p.selloVerificado && <span className="inline-flex items-center gap-1 rounded-full bg-olivo-600/10 px-2 py-0.5 text-xs font-semibold text-olivo-600"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Verificado</span>}
        </div>
        <p className="mt-0.5 text-xs font-medium text-sol-500">{subcategoria(p.subcategoriaSlug)?.nombre ?? categoria(p.categoriaSlug)?.nombre}</p>
        {p.descripcion && <p className="mt-2 line-clamp-2 text-sm text-neutral-600">{p.descripcion}</p>}
        <p className="mt-2 flex items-center gap-1 text-xs text-neutral-500">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {distrito(p.distritoSlug)?.nombre}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 self-center text-neutral-300" aria-hidden="true" />
    </Link>
  );
}
