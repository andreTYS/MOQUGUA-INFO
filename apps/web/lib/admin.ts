import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const COOKIE_ADMIN = 'moqugua_admin';

const API_URL = process.env.API_URL_INTERNAL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

// El token vive en una cookie httpOnly: solo lo usa el servidor de Next, nunca el JavaScript del navegador.
export async function apiAdmin<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get(COOKIE_ADMIN)?.value;
  if (!token) redirect('/admin/ingresar');
  const res = await fetch(`${API_URL}${ruta}`, {
    ...init,
    cache: 'no-store',
    headers: { ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), Authorization: `Bearer ${token}` },
  });
  if (res.status === 401 || res.status === 403) redirect('/admin/ingresar');
  if (!res.ok) {
    // El motivo que da la API permite mostrarlo en el panel.
    const { message } = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    throw new Error([message].flat()[0] ?? `Error ${res.status} en ${ruta}`);
  }
  const texto = await res.text();
  return (texto ? JSON.parse(texto) : null) as T;
}
