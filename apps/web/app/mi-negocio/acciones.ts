'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { leerHorario } from '@/lib/horario';
import { API_NEGOCIO as API, COOKIE_NEGOCIO, apiNegocio } from '@/lib/negocio';

const texto = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

export async function ingresar(f: FormData) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo: texto(f, 'correo'), password: String(f.get('password') ?? '') }),
  });
  if (!res.ok) redirect(`/mi-negocio/ingresar?error=${res.status === 429 ? 'bloqueado' : 'datos'}`);
  const { accessToken, usuario } = (await res.json()) as { accessToken: string; usuario: { rol: string } };
  if (usuario.rol !== 'proveedor') redirect('/mi-negocio/ingresar?error=datos');
  (await cookies()).set(COOKIE_NEGOCIO, accessToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: (process.env.SITE_URL ?? '').startsWith('https://'),
    path: '/mi-negocio',
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect('/mi-negocio');
}

export async function salir() {
  (await cookies()).delete({ name: COOKIE_NEGOCIO, path: '/mi-negocio' });
  redirect('/mi-negocio/ingresar');
}

async function terminar(res: Response, exito: string) {
  revalidatePath('/', 'layout');
  redirect(`/mi-negocio?aviso=${res.ok ? exito : 'error'}`);
}

export async function guardar(f: FormData) {
  const res = await apiNegocio(`/mi-negocio/${texto(f, 'id')}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      descripcion: texto(f, 'descripcion'),
      horariosAtencion: texto(f, 'horariosAtencion'),
      horario: leerHorario(f),
      servicios: f
        .getAll('servicio')
        .map((nombre, i) => ({ nombre: String(nombre).trim(), precio: String(f.getAll('precio')[i] ?? '').trim() || undefined }))
        .filter((s) => s.nombre),
      direccionReferencial: texto(f, 'direccionReferencial'),
      metodosPagoAceptados: f.getAll('pago'),
      whatsapp: texto(f, 'whatsapp'),
      telefono: texto(f, 'telefono'),
      sitioWeb: texto(f, 'sitioWeb'),
      redesSociales: [texto(f, 'facebook'), texto(f, 'instagram')].filter(Boolean),
    }),
  });
  await terminar(res, 'guardado');
}

export async function subirFoto(f: FormData) {
  const datos = new FormData();
  datos.set('foto', f.get('foto') as Blob, 'foto.jpg');
  const res = await apiNegocio(`/mi-negocio/${texto(f, 'id')}/fotos`, { method: 'POST', body: datos });
  await terminar(res, 'foto');
}

export async function borrarFoto(f: FormData) {
  const res = await apiNegocio(`/mi-negocio/${texto(f, 'id')}/fotos/${encodeURIComponent(texto(f, 'foto'))}`, { method: 'DELETE' });
  await terminar(res, 'borrada');
}

export async function cambiarClave(f: FormData) {
  const res = await apiNegocio('/mi-cuenta/clave', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actual: String(f.get('actual') ?? ''), nueva: String(f.get('nueva') ?? '') }),
  });
  await terminar(res, 'clave');
}

export async function responder(f: FormData) {
  const res = await apiNegocio(`/mi-negocio/${texto(f, 'id')}/resenas/${texto(f, 'resena')}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ respuesta: texto(f, 'respuesta') }),
  });
  await terminar(res, 'guardado');
}
