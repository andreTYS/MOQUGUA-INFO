import Link from 'next/link';
import { apiAdmin } from '@/lib/admin';

interface Resumen {
  pendientes: number; aprobados: number; rechazados: number; suspendidos: number;
  articulos: number; clicsWhatsapp: number; visitas: number;
}

export default async function ResumenPage() {
  const r = await apiAdmin<Resumen>('/admin/resumen');
  const cifras: [string, number, string][] = [
    ['Por aprobar', r.pendientes, '/admin/negocios'],
    ['Publicados', r.aprobados, '/admin/negocios?estado=aprobado'],
    ['Suspendidos', r.suspendidos, '/admin/negocios?estado=suspendido'],
    ['Rechazados', r.rechazados, '/admin/negocios?estado=rechazado'],
    ['Artículos', r.articulos, '/admin/articulos'],
    ['Visitas a fichas', r.visitas, '/admin/negocios?estado=aprobado'],
    ['Clics a WhatsApp', r.clicsWhatsapp, '/admin/negocios?estado=aprobado'],
  ];
  return (
    <main>
      <h1 className="text-3xl font-semibold text-vino-900">Resumen</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cifras.map(([texto, n, href]) => (
          <Link key={texto} href={href} className="tarjeta-enlace p-5">
            <p className="text-sm text-neutral-500">{texto}</p>
            <p className="mt-1 font-display text-4xl font-semibold">{n}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
