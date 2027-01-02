'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';
import { MiUbicacion } from '@/components/MiUbicacion';
import { ingresar } from '../mi-negocio/acciones';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function AltaRapida() {
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setAviso('');
    setEnviando(true);
    const datos = Object.fromEntries(f);
    const r = await fetch(`${API}/servicios/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...datos,
        lat: undefined,
        lng: undefined,
        punto: datos.lat ? { lat: Number(datos.lat), lng: Number(datos.lng) } : undefined,
        acepta: datos.acepta === 'on',
        marketing: datos.marketing === 'on',
      }),
    }).catch(() => null);
    if (!r?.ok) {
      const d = await r?.json().catch(() => null);
      setAviso([d?.message].flat()[0] ?? 'Sin conexión. Inténtalo de nuevo.');
      return setEnviando(false);
    }
    // Entra directo a su panel.
    const sesion = new FormData();
    sesion.set('correo', String(datos.whatsapp));
    sesion.set('password', String(datos.clave));
    await ingresar(sesion);
  }

  return (
    <form onSubmit={enviar} className="tarjeta space-y-3 p-5">
      <input name="nombre" required minLength={2} maxLength={80} placeholder="Tu nombre o el de tu servicio" aria-label="Nombre" autoComplete="name" className="campo" />
      <select name="subcategoriaSlug" required defaultValue="" aria-label="Servicio" className="campo">
        <option value="" disabled>¿Qué servicio ofreces?</option>
        {CATEGORIAS_PRINCIPALES.map((c) => <optgroup key={c.slug} label={c.nombre}>{c.subcategorias.map((s) => <option key={s.slug} value={s.slug}>{s.nombre}</option>)}</optgroup>)}
      </select>
      <select name="distritoSlug" required defaultValue="" aria-label="Distrito" className="campo">
        <option value="" disabled>¿En qué distrito?</option>
        {TAXONOMIA_TERRITORIAL.map((p) => <optgroup key={p.slug} label={p.nombre}>{p.distritos.map((d) => <option key={d.slug} value={d.slug}>{d.nombre}</option>)}</optgroup>)}
      </select>
      <MiUbicacion />
      <input name="whatsapp" type="tel" required pattern="9[0-9]{8}" maxLength={9} placeholder="Tu WhatsApp" aria-label="WhatsApp" autoComplete="tel-national" className="campo" />
      <input name="clave" type="password" required minLength={6} placeholder="Crea una clave (6 o más)" aria-label="Clave" autoComplete="new-password" className="campo" />
      <input name="descripcion" maxLength={300} placeholder="Qué haces (opcional)" aria-label="Descripción" className="campo" />
      <label className="flex gap-2 text-sm"><input type="checkbox" name="acepta" required /> <span>Acepto las <Link href="/condiciones" className="underline">condiciones</Link> y la <Link href="/privacidad" className="underline">privacidad</Link>.</span></label>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="marketing" /> Quiero recibir novedades por WhatsApp.</label>
      {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
      <button disabled={enviando} className="boton w-full">{enviando ? 'Creando…' : 'Publicar mi servicio'}</button>
    </form>
  );
}
