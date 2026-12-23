'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, Landmark, LayoutGrid, Plus, Siren } from 'lucide-react';

const ITEMS = [
  { href: '/', texto: 'Inicio', Icono: House },
  { href: '/directorio', texto: 'Directorio', Icono: LayoutGrid },
  { href: '/registro-proveedor', texto: 'Registrar', Icono: Plus, central: true },
  { href: '/articulos', texto: 'Cultura', Icono: Landmark },
  { href: '/emergencias', texto: 'SOS', Icono: Siren },
];

// Navegación inferior, al alcance del pulgar (PRD secc. 7: mobile-first).
export function BarraMovil() {
  const ruta = usePathname();
  if (ruta.startsWith('/admin')) return null;

  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-arena-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ href, texto, Icono, central }) => {
          const activo = href === '/' ? ruta === '/' : ruta.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={activo ? 'page' : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${activo ? 'text-vino-700' : 'text-neutral-500'}`}>
                {central ? (
                  <span className="-mt-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-vino-700 text-white shadow-lg shadow-vino-900/30 ring-4 ring-arena-50">
                    <Icono className="h-6 w-6" aria-hidden="true" />
                  </span>
                ) : (
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full ${activo ? 'bg-vino-100' : ''}`}>
                    <Icono className="h-5 w-5" aria-hidden="true" />
                  </span>
                )}
                {texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
