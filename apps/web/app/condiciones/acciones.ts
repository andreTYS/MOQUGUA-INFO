'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_CONDICIONES } from './cookie';

export async function aceptarCondiciones(f: FormData) {
  if (f.get('acepto') !== 'on') redirect('/condiciones');
  (await cookies()).set(COOKIE_CONDICIONES, '1', { maxAge: 60 * 60 * 24, path: '/', sameSite: 'lax' });
  redirect('/registro-proveedor');
}
