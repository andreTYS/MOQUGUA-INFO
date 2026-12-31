// Sesión de quien juega: el token vive en el teléfono y se envía a la API desde el navegador.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';
const CLAVE = 'jugador';

export const hayJugador = () => typeof window !== 'undefined' && !!localStorage.getItem(CLAVE);
export const salirJugador = () => localStorage.removeItem(CLAVE);
export const entrarJugador = (token: string) => localStorage.setItem(CLAVE, token);

export async function apiJugador<T>(ruta: string, cuerpo?: unknown, metodo = cuerpo === undefined ? 'GET' : 'POST'): Promise<T> {
  const token = localStorage.getItem(CLAVE);
  const r = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  const texto = await r.text();
  const datos = texto ? JSON.parse(texto) : null;
  if (r.status === 401 && token && !ruta.endsWith('ingresar')) salirJugador();
  if (!r.ok) throw new Error([datos?.message].flat()[0] ?? 'No se pudo');
  return datos as T;
}
