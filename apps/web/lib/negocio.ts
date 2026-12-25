import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const COOKIE_NEGOCIO = 'moqugua_negocio';
export const API_NEGOCIO = process.env.API_URL_INTERNAL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

// Sesión del dueño de un negocio: el token solo lo usa el servidor de Next.
export async function apiNegocio(ruta: string, init: RequestInit = {}) {
  const token = (await cookies()).get(COOKIE_NEGOCIO)?.value;
  if (!token) redirect('/mi-negocio/ingresar');
  const res = await fetch(`${API_NEGOCIO}${ruta}`, {
    ...init,
    cache: 'no-store',
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
  });
  if (res.status === 401 || res.status === 403) redirect('/mi-negocio/ingresar');
  return res;
}
