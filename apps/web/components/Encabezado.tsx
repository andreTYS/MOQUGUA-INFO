import Link from 'next/link';
import { Icono } from './Icono';

const ENLACES = [
  { href: '/directorio', texto: 'Directorio' },
  { href: '/#rutas', texto: 'Rutas' },
  { href: '/articulos', texto: 'Cultura e historia' },
  { href: '/#provincias', texto: 'Provincias' },
];

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-xl font-bold ${claro ? 'text-white' : 'text-vino-900'}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#6f1d37" />
        <circle cx="22" cy="10" r="3.5" fill="#f4c878" />
        <path d="M5 24l8-11 5 7 3-3 6 7z" fill="#fcfaf6" />
      </svg>
      <span>moquegua<span className="text-sol-500">.info</span></span>
    </Link>
  );
}

export function Encabezado() {
  return (
    <header className="sticky top-0 z-30 border-b border-arena-200 bg-white/90 backdrop-blur">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          {ENLACES.map((e) => (
            <Link key={e.href} href={e.href} className="hover:text-vino-600">{e.texto}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/emergencias" className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
            <Icono nombre="alerta" className="h-4 w-4" />
            <span className="hidden sm:inline">Emergencias</span>
          </Link>
          <Link href="/registro-proveedor" className="boton hidden !py-2.5 sm:inline-flex">Registra tu negocio</Link>
          <details className="relative md:hidden">
            <summary className="cursor-pointer list-none rounded-xl border border-arena-200 p-2" aria-label="Menú">
              <Icono nombre="menu" />
            </summary>
            <div className="tarjeta absolute right-0 mt-2 flex w-56 flex-col p-2 shadow-xl">
              {[...ENLACES, { href: '/registro-proveedor', texto: 'Registra tu negocio' }].map((e) => (
                <a key={e.href} href={e.href} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-arena-100">{e.texto}</a>
              ))}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
