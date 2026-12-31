import Link from 'next/link';
import { BookOpen, CalendarDays, ChevronRight, FileText, Gift, Landmark, LayoutGrid, Lock, Map as MapaIcono, MapPinned, MessageCircle, Plus, Shield, Siren, Store, Wrench } from 'lucide-react';

export const metadata = { title: 'Más — moquegua.info' };

// En el teléfono reemplaza al pie de página.
const GRUPOS = [
  ['Explorar', [['/emergencias', 'Emergencias (SOS)', Siren], ['/puntos', 'Puntos y cupones', Gift], ['/mapa', 'Mapa de negocios', MapaIcono], ['/categorias', 'Categorías', LayoutGrid], ['/#provincias', 'Distritos', MapPinned], ['/agenda', 'Agenda de eventos', CalendarDays], ['/articulos', 'Cultura e historia', Landmark], ['/solicitar', 'Pide un servicio', MessageCircle]]],
  ['Para tu negocio', [['/ofrecer', '¿Ofreces servicios?', Wrench], ['/registro-proveedor', 'Registra tu negocio', Plus], ['/mi-negocio', 'Mi negocio (ingresar)', Store]]],
  ['Legal', [['/condiciones', 'Condiciones del servicio', FileText], ['/privacidad', 'Política de privacidad', Shield], ['/mis-datos', 'Mis datos personales', Lock], ['/creditos', 'Créditos de fotos y mapas', BookOpen]]],
] as const;

export default function MasPage() {
  return (
    <main className="contenedor max-w-xl py-5">
      <h1 className="text-2xl font-semibold text-vino-900">Más</h1>
      {GRUPOS.map(([titulo, enlaces]) => (
        <section key={titulo} className="mt-5">
          <h2 className="rotulo">{titulo}</h2>
          <ul className="tarjeta mt-2 divide-y divide-arena-200">
            {enlaces.map(([href, texto, Dibujo]) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 p-4 text-sm font-semibold">
                  <span className="insignia h-9 w-9 !rounded-xl"><Dibujo className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" /></span>
                  <span className="flex-1">{texto}</span>
                  <ChevronRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-neutral-500"><BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> © 2026 Moquegua Info · Desarrollado por Moqueguasoft</p>
    </main>
  );
}
