'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import QRCode from 'qrcode';
import { redirect } from 'next/navigation';
import { COOKIE_ADMIN, apiAdmin } from '@/lib/admin';

const API_URL = process.env.API_URL_INTERNAL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';
const texto = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

export async function ingresar(f: FormData) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo: texto(f, 'correo'), password: String(f.get('password') ?? ''), codigo: texto(f, 'codigo') }),
  });
  if (!res.ok) redirect(`/admin/ingresar?error=${res.status === 429 ? 'bloqueado' : 'datos'}`);
  const { accessToken } = (await res.json()) as { accessToken: string };
  (await cookies()).set(COOKIE_ADMIN, accessToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: (process.env.SITE_URL ?? '').startsWith('https://'),
    path: '/admin',
    maxAge: 60 * 60 * 8,
  });
  redirect('/admin');
}

export async function salir() {
  (await cookies()).delete({ name: COOKIE_ADMIN, path: '/admin' });
  redirect('/admin/ingresar');
}

// Tras cada cambio se purga la caché para que el sitio público lo muestre al instante.
export async function moderar(f: FormData) {
  const sello = f.get('selloVerificado');
  await apiAdmin(`/admin/proveedores/${texto(f, 'id')}`, {
    method: 'PATCH',
    body: JSON.stringify({
      estadoModeracion: texto(f, 'estado') || undefined,
      selloVerificado: sello === null ? undefined : sello === 'true',
    }),
  });
  revalidatePath('/', 'layout');
}

export async function guardarArticulo(f: FormData) {
  const id = texto(f, 'id');
  const distrito = texto(f, 'distrito'); // "provincia/distrito", "provincia" o vacío
  const [provinciaSlug, distritoSlug] = distrito.split('/');
  await apiAdmin(id ? `/admin/articulos/${id}` : '/admin/articulos', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify({
      titulo: texto(f, 'titulo'),
      tipo: texto(f, 'tipo'),
      contenido: texto(f, 'contenido'),
      provinciaSlug: provinciaSlug || undefined,
      distritoSlug: distritoSlug || undefined,
      // La hora del formulario es la de Perú (UTC-5).
      fechaEvento: texto(f, 'fechaEvento') ? `${texto(f, 'fechaEvento')}:00-05:00` : undefined,
      publicado: f.get('publicado') === 'on',
    }),
  });
  revalidatePath('/', 'layout');
  redirect('/admin/articulos');
}

export async function crearContacto(f: FormData) {
  await apiAdmin('/admin/emergencias', {
    method: 'POST',
    body: JSON.stringify({
      nombre: texto(f, 'nombre'),
      categoria: texto(f, 'categoria'),
      telefono: texto(f, 'telefono'),
      provinciaSlug: texto(f, 'provinciaSlug'),
    }),
  });
  revalidatePath('/', 'layout');
}

export async function borrarContacto(f: FormData) {
  await apiAdmin(`/admin/emergencias/${texto(f, 'id')}`, { method: 'DELETE' });
  revalidatePath('/', 'layout');
}

export async function moderarResena(f: FormData) {
  await apiAdmin(`/admin/resenas/${texto(f, 'id')}`, { method: 'PATCH', body: JSON.stringify({ estado: texto(f, 'estado') }) });
  revalidatePath('/', 'layout');
}

export async function atenderSolicitud(f: FormData) {
  await apiAdmin(`/admin/solicitudes/${texto(f, 'id')}/atendida`, { method: 'PATCH' });
  revalidatePath('/admin/solicitudes');
}

export async function borrarSolicitud(f: FormData) {
  await apiAdmin(`/admin/solicitudes/${texto(f, 'id')}`, { method: 'DELETE' });
  revalidatePath('/admin/solicitudes');
}

export async function borrarFotoAdmin(f: FormData) {
  await apiAdmin(`/admin/proveedores/${texto(f, 'id')}/fotos/${encodeURIComponent(texto(f, 'foto'))}`, { method: 'DELETE' });
  revalidatePath('/', 'layout');
}

export async function darAcceso(_previo: string, f: FormData): Promise<string> {
  try {
    const r = await apiAdmin<{ correo: string; clave: string | null }>(`/admin/proveedores/${texto(f, 'id')}/acceso`, {
      method: 'POST',
      body: JSON.stringify({ correo: texto(f, 'correo') }),
    });
    return r.clave
      ? `Correo: ${r.correo} · Clave temporal: ${r.clave} (cópiala ahora, no se vuelve a mostrar)`
      : `Negocio vinculado a la cuenta ${r.correo}. Entra con su clave de siempre.`;
  } catch (error) {
    // redirect() de Next funciona lanzando una excepción: se deja pasar.
    if (error && typeof error === 'object' && 'digest' in error) throw error;
    return 'No se pudo: revisa el correo (no puede ser una cuenta del equipo).';
  }
}

export async function atender(f: FormData) {
  await apiAdmin(`/admin/${texto(f, 'tipo') === 'arco' ? 'arco' : 'reportes'}/${texto(f, 'id')}`, { method: 'PATCH' });
  revalidatePath('/admin/datos');
}

export async function iniciar2fa(): Promise<{ secreto: string; qr: string } | null> {
  const { secreto, uri } = await apiAdmin<{ secreto: string; uri: string }>('/auth/2fa/iniciar', { method: 'POST' });
  return { secreto, qr: await QRCode.toDataURL(uri, { width: 416, margin: 1 }) };
}

export async function cambiar2fa(f: FormData) {
  let mal = false;
  try {
    await apiAdmin(`/auth/2fa/${f.get('activar') ? 'activar' : 'desactivar'}`, { method: 'POST', body: JSON.stringify({ codigo: texto(f, 'codigo') }) });
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error) throw error;
    mal = true;
  }
  redirect(`/admin/seguridad${mal ? '?error=1' : ''}`);
}

export async function crearPregunta(f: FormData) {
  for (const clave of ['foto', 'foto0', 'foto1', 'foto2']) {
    const archivo = f.get(clave);
    if (archivo instanceof File && archivo.size === 0) f.delete(clave);
  }
  // Los campos internos de Next no se reenvían a la API.
  for (const clave of [...f.keys()]) if (clave.startsWith('$')) f.delete(clave);
  await apiAdmin('/admin/preguntas', { method: 'POST', body: f });
  revalidatePath('/admin/juegos');
}

export async function borrarPregunta(f: FormData) {
  await apiAdmin(`/admin/preguntas/${texto(f, 'id')}`, { method: 'DELETE' });
  revalidatePath('/admin/juegos');
}

export async function crearPremio(f: FormData) {
  await apiAdmin('/admin/premios', {
    method: 'POST',
    body: JSON.stringify({ titulo: texto(f, 'titulo'), negocio: texto(f, 'negocio'), condiciones: texto(f, 'condiciones'), cantidad: Number(texto(f, 'cantidad')), venceEl: texto(f, 'venceEl') || undefined }),
  });
  revalidatePath('/admin/juegos');
}

export async function alternarPremio(f: FormData) {
  await apiAdmin(`/admin/premios/${texto(f, 'id')}/alternar`, { method: 'PATCH' });
  revalidatePath('/admin/juegos');
}

export async function entregarCanje(f: FormData) {
  await apiAdmin(`/admin/canjes/${texto(f, 'id')}/entregado`, { method: 'PATCH' });
  revalidatePath('/admin/juegos');
}

export async function guardarLinea(id: string | null, linea: unknown): Promise<boolean> {
  try {
    await apiAdmin(id ? `/admin/lineas/${id}` : '/admin/lineas', { method: id ? 'PUT' : 'POST', body: JSON.stringify(linea) });
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error) throw error;
    return false;
  }
  revalidatePath('/admin/transporte');
  return true;
}

export async function borrarLinea(id: string) {
  await apiAdmin(`/admin/lineas/${id}`, { method: 'DELETE' });
  revalidatePath('/admin/transporte');
}
