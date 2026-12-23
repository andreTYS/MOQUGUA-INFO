import Link from 'next/link';

export function Pie() {
  return (
    <footer className="mt-20 bg-vino-900 text-arena-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm md:flex-row md:justify-between">
        <div>
          <p className="text-lg font-bold">moquegua.info</p>
          <p className="mt-1 opacity-80">Directorio, turismo y cultura de la región Moquegua, Perú.</p>
        </div>
        <div className="flex flex-wrap gap-5">
          <Link href="/directorio">Directorio</Link>
          <Link href="/articulos">Cultura e historia</Link>
          <Link href="/registro-proveedor">Registra tu negocio</Link>
        </div>
      </div>
    </footer>
  );
}
