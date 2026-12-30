'use client';

export interface Ubicacion { lat: number; lng: number }

// Se guarda solo en el teléfono; viaja al servidor únicamente para ordenar búsquedas.
export function ubicacionGuardada(): Ubicacion | null {
  try {
    const u = JSON.parse(localStorage.getItem('ubicacion') ?? 'null');
    return Number.isFinite(u?.lat) && Number.isFinite(u?.lng) ? u : null;
  } catch {
    return null;
  }
}

export function pedirUbicacion(): Promise<Ubicacion> {
  return new Promise((ok, mal) => {
    if (!navigator.geolocation) return mal(new Error('sin GPS'));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const u = { lat: +coords.latitude.toFixed(5), lng: +coords.longitude.toFixed(5) };
        try { localStorage.setItem('ubicacion', JSON.stringify(u)); } catch {}
        ok(u);
      },
      mal,
      { timeout: 10000, maximumAge: 60000 },
    );
  });
}
