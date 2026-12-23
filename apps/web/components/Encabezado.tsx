import Link from 'next/link';

const ENLACES = [
  { href: '/', texto: 'Inicio' },
  { href: '/directorio', texto: 'Directorio' },
  { href: '/articulos', texto: 'Cultura e historia' },
  { href: '/#provincias', texto: 'Provincias' },
];

export function Encabezado() {
  return (
    <header className="sticky top-0 z-20 border-b border-arena-200 bg-arena-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-vino-700">
          moquegua<span className="text-sol-500">.info</span>
        </Link>
        <nav className="order-3 flex w-full gap-5 overflow-x-auto text-sm font-medium whitespace-nowrap md:order-2 md:w-auto">
          {ENLACES.map((e) => (
            <Link key={e.href} href={e.href} className="py-1 hover:text-vino-600">
              {e.texto}
            </Link>
          ))}
        </nav>
        <Link
          href="/registro-proveedor"
          className="order-2 rounded-full bg-vino-700 px-4 py-2 text-sm font-semibold text-white hover:bg-vino-900 md:order-3"
        >
          Registra tu negocio
        </Link>
      </div>
    </header>
  );
}
