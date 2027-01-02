import { HttpException } from '@nestjs/common';

export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date());

// Freno por IP o cuenta, en memoria (se reinicia con el contenedor).
export function limitador(maximo: number, ventanaMs: number) {
  const usos = new Map<string, number[]>();
  return (clave: string) => {
    const ahora = Date.now();
    const recientes = (usos.get(clave) ?? []).filter((t) => ahora - t < ventanaMs);
    if (recientes.length >= maximo) throw new HttpException('Demasiados intentos; prueba más tarde', 429);
    if (usos.size > 10_000) usos.clear();
    usos.set(clave, [...recientes, ahora]);
  };
}

// PostGIS guarda primero la longitud.
export const aGeoJson = ({ lat, lng }: { lat: number; lng: number }) => ({ type: 'Point' as const, coordinates: [lng, lat] });
