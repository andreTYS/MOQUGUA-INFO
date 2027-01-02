import {
  Bus, Grape, HeartPulse, Mountain, ShoppingBag, Wrench, MapPin, type LucideIcon,
} from 'lucide-react';

// Icono de cada categoría del directorio (librería Lucide).
const POR_CATEGORIA: Record<string, LucideIcon> = {
  'oficios-y-hogar': Wrench,
  'gastronomia-y-bebidas': Grape,
  'comercio-y-abastecimiento': ShoppingBag,
  'turismo-y-hospitalidad': Mountain,
  'transporte-y-movilidad': Bus,
  'servicios-profesionales-y-salud': HeartPulse,
};

// Fija el color de la categoría para insignia-cat, etiqueta-cat y banda-cat.
export const colorCategoria = (slug: string) => ({ '--cat': `var(--cat-${slug})` }) as React.CSSProperties;

export function Icono({ nombre, className = 'h-5 w-5' }: { nombre: string; className?: string }) {
  const Dibujo = POR_CATEGORIA[nombre] ?? MapPin;
  return <Dibujo className={className} strokeWidth={1.75} aria-hidden="true" />;
}
