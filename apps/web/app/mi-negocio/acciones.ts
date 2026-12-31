'use server';

import { correoDeWhatsapp } from '@moqugua/shared';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { leerHorario } from '@/lib/horario';
import { API_NEGOCIO as API, COOKIE_NEGOCIO, apiNegocio } from '@/lib/negocio';

const texto = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

async function guardarSesion(accessToken: string) {
  (await cookies()).set(COOKIE_NEGOCIO, accessToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: (process.env.SITE_URL ?? '').startsWith('https://'),
    path: '/mi-negocio',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function ingresar(f: FormData) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo: /^9\d{8}$/.test(texto(f, 'correo')) ? correoDeWhatsapp(texto(f, 'correo')) : texto(f, 'correo'), password: String(f.get('password') ?? '') }),
  });
  if (!res.ok) redirect(`/mi-negocio/ingresar?error=${res.status === 429 ? 'bloqueado' : 'datos'}`);
  const { accessToken, usuario } = (await res.json()) as { accessToken: string; usuario: { rol: string } };
  if (usuario.rol !== 'proveedor') redirect('/mi-negocio/ingresar?error=datos');
  await guardarSesion(accessToken);
  redirect('/mi-negocio');
}

export async function salir() {
  (await cookies()).delete({ name: COOKIE_NEGOCIO, path: '/mi-negocio' });
  redirect('/mi-negocio/ingresar');
}

async function terminar(res: Response, exito: string) {
  revalidatePath('/', 'layout');
  if (res.ok) redirect(`/mi-negocio?aviso=${exito}`);
  // El motivo que da la API ("Ese código ya se usó") se muestra tal cual.
  const { message } = (await res.json().catch(() => ({}))) as { message?: string | string[] };
  redirect(`/mi-negocio?aviso=error&detalle=${encodeURIComponent([message].flat()[0] ?? '')}`);
}

const enviar = (ruta: string, cuerpo: unknown, method = 'POST') => apiNegocio(ruta, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

export async function pedirPlan(f: FormData) {
  await terminar(await enviar(`/mi-negocio/${texto(f, 'id')}/cobros`, { plan: texto(f, 'plan'), meses: Number(texto(f, 'meses')), metodo: texto(f, 'metodo'), operacion: texto(f, 'operacion') || undefined }), 'plan');
}

export async function estadoReserva(f: FormData) {
  await terminar(await enviar(`/mi-negocio/${texto(f, 'id')}/reservas/${texto(f, 'reserva')}`, { estado: texto(f, 'estado') }, 'PATCH'), 'guardado');
}

export async function crearCupon(f: FormData) {
  await terminar(await enviar(`/mi-negocio/${texto(f, 'id')}/cupones`, { titulo: texto(f, 'titulo'), descripcion: texto(f, 'descripcion'), stock: Number(texto(f, 'stock')), venceEl: texto(f, 'venceEl') || undefined }), 'cupon');
}

export async function validarCupon(f: FormData) {
  await terminar(await enviar(`/mi-negocio/${texto(f, 'id')}/validar`, { codigo: texto(f, 'codigo') }), 'validado');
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
  // La clave anterior cierra las sesiones; esta sigue con el token nuevo.
  if (res.ok) {
    const { accessToken } = (await res.json()) as { accessToken: string };
    await guardarSesion(accessToken);
    redirect('/mi-negocio?aviso=clave');
  }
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

export async function cotizarPedido(f: FormData) {
  await terminar(await enviar(`/mi-negocio/${texto(f, 'id')}/pedidos/${texto(f, 'pedido')}`, { precio: Number(texto(f, 'precio')), mensaje: texto(f, 'mensaje') }), 'pedido');
}

export async function cambiarAvisos(id: string, datos: PushSubscriptionJSON, activar: boolean) {
  const res = await apiNegocio(`/mi-negocio/${encodeURIComponent(id)}/avisos`, {
    method: activar ? 'POST' : 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(activar ? datos : { endpoint: datos.endpoint }),
  });
  return res.ok;
}
