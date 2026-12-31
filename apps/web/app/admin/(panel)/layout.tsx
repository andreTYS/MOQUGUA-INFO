import Link from 'next/link';
import { salir } from '../acciones';

const SECCIONES = [['/admin', 'Resumen'], ['/admin/negocios', 'Negocios'], ['/admin/solicitudes', 'Pedidos'], ['/admin/resenas', 'Reseñas'], ['/admin/articulos', 'Artículos'], ['/admin/emergencias', 'Emergencias'], ['/admin/clientes', 'Clientes'], ['/admin/datos', 'Avisos'], ['/admin/juegos', 'Juegos'], ['/admin/puntos', 'Puntos'], ['/admin/cobros', 'Cobros'], ['/admin/transporte', 'Combis'], ['/admin/seguridad', 'Seguridad']];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="mb-8 flex flex-wrap items-center gap-2 border-b border-arena-200 pb-4" aria-label="Panel">
        {SECCIONES.map(([href, texto]) => <Link key={href} href={href} className="boton-suave !py-2">{texto}</Link>)}
        <form action={salir} className="ml-auto"><button className="text-sm font-semibold text-neutral-500 hover:text-vino-700">Cerrar sesión</button></form>
      </nav>
      {children}
    </>
  );
}
