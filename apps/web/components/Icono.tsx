// Iconos de línea propios (24x24).
const TRAZOS = {
  'oficios-y-hogar': 'M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8 7.2 20l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.9-.6-.6-2.9z',
  'gastronomia-y-bebidas': 'M7 3h10c0 6-2 9-5 9S7 9 7 3zM12 12v8M8 21h8M7.4 7h9.2',
  'comercio-y-abastecimiento': 'M4 9h16l-1 11H5zM8 9V7a4 4 0 0 1 8 0v2',
  'turismo-y-hospitalidad': 'M3 20l6-11 4 6 2-3 6 8zM17 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  'transporte-y-movilidad': 'M5 16V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10zM5 11h14M7 16v3M17 16v3M8.5 13.5h.1M15.5 13.5h.1',
  'servicios-profesionales-y-salud': 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  ubicacion: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  telefono: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1.5 1.5 0 0 1-1.5 1.5C10 20 4 14 3.500 5.5A1.5 1.5 0 0 1 5 4z',
  alerta: 'M12 3l10 18H2zM12 10v5M12 18h.1',
  menu: 'M4 7h16M4 12h16M4 17h16',
  flecha: 'M5 12h14M13 6l6 6-6 6',
  reloj: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
};

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, className = 'h-5 w-5' }: { nombre: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={TRAZOS[nombre as NombreIcono] ?? TRAZOS.ubicacion} />
    </svg>
  );
}
