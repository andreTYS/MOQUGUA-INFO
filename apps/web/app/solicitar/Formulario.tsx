'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CircleCheck, Send } from 'lucide-react';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function Formulario({ subcategoria }: { subcategoria?: string }) {
  const [estado, setEstado] = useState<'inicial' | 'enviando' | 'listo'>('inicial');
  const [aviso, setAviso] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAviso('');
    setEstado('enviando');
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(`${API}/solicitudes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...datos, aceptaProveedores: datos.aceptaProveedores === 'on' }),
      });
      if (res.ok) return setEstado('listo');
      setAviso(res.status === 429 ? 'Enviaste varios pedidos; intenta más tarde.' : 'No se pudo enviar. Revisa los datos.');
    } catch {
      setAviso('Sin conexión. Inténtalo de nuevo.');
    }
    setEstado('inicial');
  }

  if (estado === 'listo') {
    return (
      <div className="tarjeta p-8 text-center" role="status">
        <CircleCheck className="mx-auto h-12 w-12 text-olivo-600" aria-hidden="true" />
        <p className="mt-3 text-xl font-semibold">Recibimos tu pedido</p>
        <p className="mt-2 text-sm text-neutral-600">Los proveedores de este servicio en tu provincia ya pueden verlo. Hasta 3 te escribirán por WhatsApp.</p>
        <Link href="/directorio" className="boton mt-5">Ver el directorio</Link>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="tarjeta space-y-4 p-5 md:p-7">
      <label className="block text-sm font-semibold">¿Qué servicio necesitas?
        <select name="subcategoriaSlug" required defaultValue={subcategoria ?? ''} className="campo mt-1">
          <option value="" disabled>Elige un servicio</option>
          {CATEGORIAS_PRINCIPALES.map((c) => (
            <optgroup key={c.slug} label={c.nombre}>
              {c.subcategorias.map((s) => <option key={s.slug} value={s.slug}>{s.nombre}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">¿En qué distrito?
        <select name="distritoSlug" required defaultValue="" className="campo mt-1">
          <option value="" disabled>Elige tu distrito</option>
          {TAXONOMIA_TERRITORIAL.map((p) => (
            <optgroup key={p.slug} label={p.nombre}>
              {p.distritos.map((d) => <option key={d.slug} value={d.slug}>{d.nombre}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">Cuéntanos qué necesitas
        <textarea name="descripcion" required minLength={10} maxLength={600} rows={4} placeholder="Ej.: se rompió una tubería en la cocina, necesito arreglo hoy." className="campo mt-1" />
        <span className="mt-1 block text-xs font-normal text-neutral-500">No escribas tu dirección exacta ni tu número aquí.</span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Tu nombre
          <input name="nombre" required minLength={2} maxLength={60} autoComplete="name" className="campo mt-1" />
        </label>
        <label className="block text-sm font-semibold">Tu WhatsApp
          <input name="whatsapp" required inputMode="numeric" pattern="9[0-9]{8}" maxLength={9} autoComplete="tel-national" placeholder="9XXXXXXXX" className="campo mt-1" />
        </label>
      </div>
      <label className="flex items-start gap-2 text-sm text-neutral-600">
        <input type="checkbox" name="aceptaProveedores" required className="mt-1" />
        <span>Autorizo que los proveedores de este servicio vean mi pedido y que hasta 3 reciban mi WhatsApp para escribirme, según la <Link href="/privacidad" className="underline">política de privacidad</Link>.</span>
      </label>
      {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
      <button disabled={estado === 'enviando'} className="boton w-full"><Send className="h-4 w-4" aria-hidden="true" /> {estado === 'enviando' ? 'Enviando...' : 'Pedir servicio'}</button>
    </form>
  );
}
