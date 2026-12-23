import Link from 'next/link';
import { categoria, distrito, subcategoria, type Ficha } from '@/lib/datos';
import { Icono } from './Icono';

export function TarjetaProveedor({ p }: { p: Ficha }) {
  return (
    <Link href={`/proveedores/${p.id}`} className="tarjeta-enlace flex gap-4 p-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-vino-50 text-vino-700">
        <Icono nombre={p.categoriaSlug} className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{p.razonSocialONombre}</h3>
          {p.selloVerificado && <span className="rounded-full bg-olivo-600/10 px-2 py-0.5 text-xs font-semibold text-olivo-600">✓ Verificado</span>}
        </div>
        <p className="mt-0.5 text-xs font-medium text-sol-500">{subcategoria(p.subcategoriaSlug)?.nombre ?? categoria(p.categoriaSlug)?.nombre}</p>
        {p.descripcion && <p className="mt-2 line-clamp-2 text-sm text-neutral-600">{p.descripcion}</p>}
        <p className="mt-2 flex items-center gap-1 text-xs text-neutral-500">
          <Icono nombre="ubicacion" className="h-3.5 w-3.5" />
          {distrito(p.distritoSlug)?.nombre}
        </p>
      </div>
    </Link>
  );
}
