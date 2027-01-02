import Link from 'next/link';
import { TAXONOMIA_TERRITORIAL, CATEGORIAS_PRINCIPALES } from '@moqugua/shared';
import { Logo } from './Encabezado';

export function Pie() {
  return (
    <footer className="pie mt-24 hidden lg:block">
      <div className="contenedor grid gap-10 py-14 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo claro />
          <p className="mt-3 max-w-xs leading-relaxed opacity-75">Directorio, turismo y cultura de la región Moquegua, Perú.</p>
        </div>
        <Columna titulo="Categorías" enlaces={CATEGORIAS_PRINCIPALES.map((c) => [`/directorio?categoriaSlug=${c.slug}`, c.nombre])} />
        <Columna titulo="Provincias" enlaces={TAXONOMIA_TERRITORIAL.map((p) => [`/directorio?provinciaSlug=${p.slug}`, p.nombre])} />
        <Columna titulo="Plataforma" enlaces={[['/registro-proveedor', 'Registra tu negocio'], ['/mi-negocio', 'Mi negocio (ingresar)'], ['/ofrecer', 'Publica tu servicio'], ['/categorias', 'Todas las categorías'], ['/articulos', 'Cultura e historia'], ['/mapa', 'Mapa de negocios'], ['/agenda', 'Agenda de eventos'], ['/trivia', 'Trivia Moquegua'], ['/emergencias', 'Emergencias'], ['/privacidad', 'Política de privacidad'], ['/puntos', 'Puntos y cupones'], ['/mis-datos', 'Mis datos personales'], ['/creditos', 'Créditos']]} />
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs opacity-60">© 2026 Moquegua Info · Desarrollado por Moqueguasoft</p>
    </footer>
  );
}

function Columna({ titulo, enlaces }: { titulo: string; enlaces: string[][] }) {
  return (
    <div>
      <p className="font-semibold text-sol-300">{titulo}</p>
      <ul className="mt-3 space-y-2">
        {enlaces.map(([href, texto]) => (
          <li key={href}><Link href={href} className="opacity-80 hover:opacity-100">{texto}</Link></li>
        ))}
      </ul>
    </div>
  );
}
