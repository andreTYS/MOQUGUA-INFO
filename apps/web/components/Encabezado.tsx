import Link from 'next/link';
import { SelectorTema } from '@/components/SelectorTema';
import { CircleUserRound, Plus, Siren } from 'lucide-react';

const ENLACES = [
  { href: '/directorio', texto: 'Directorio' },
  { href: '/categorias', texto: 'Categorías' },
  { href: '/transporte', texto: 'Combis' },
  { href: '/mapa', texto: 'Mapa' },
  { href: '/trivia', texto: 'Jugar' },
  { href: '/agenda', texto: 'Agenda' },
  { href: '/articulos', texto: 'Cultura' },
];

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-xl font-bold ${claro ? 'text-white' : 'text-vino-900'}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" style={{ fill: 'var(--color-vino-700)' }} />
        <circle cx="22" cy="10" r="3.5" style={{ fill: 'var(--color-sol-300)' }} />
        <path d="M5 24l8-11 5 7 3-3 6 7z" style={{ fill: '#fff' }} />
      </svg>
      <span>moquegua<span className="text-sol-500">.info</span></span>
    </Link>
  );
}

export function Encabezado() {
  return (
    <header className="filete sticky top-0 z-30 border-b border-arena-200 bg-white/90 backdrop-blur">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-medium whitespace-nowrap lg:flex">
          {ENLACES.map((e) => (
            <Link key={e.href} href={e.href} className="hover:text-vino-600">{e.texto}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/emergencias" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 lg:flex">
            <Siren className="h-4 w-4" aria-hidden="true" /> <span className="sr-only xl:not-sr-only">Emergencias</span>
          </Link>
          <Link href="/registro-proveedor" className="boton hidden whitespace-nowrap !py-2.5 lg:inline-flex"><Plus className="h-4 w-4" aria-hidden="true" /> <span className="xl:hidden">Registrar</span><span className="hidden xl:inline">Registra tu negocio</span></Link>
          <SelectorTema />
          <Link href="/mi-negocio" aria-label="Mi negocio" className="rounded-full p-2 text-vino-700 hover:bg-arena-100"><CircleUserRound className="h-5 w-5" aria-hidden="true" /></Link>
          <Link href="/emergencias" aria-label="Emergencias" className="rounded-full bg-red-50 p-2 text-red-700 lg:hidden"><Siren className="h-5 w-5" aria-hidden="true" /></Link>
        </div>
      </div>
    </header>
  );
}
