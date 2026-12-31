'use client';

import { useState } from 'react';
import { CalendarDays } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function Reservar({ proveedorId, hoy }: { proveedorId: string; hoy: string }) {
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setAviso('');
    const r = await fetch(`${API_URL}/proveedores/${proveedorId}/reservas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: f.get('nombre'), whatsapp: f.get('whatsapp'), fecha: f.get('fecha'), hora: f.get('hora') || undefined, detalle: f.get('detalle'), acepta: f.get('acepta') === 'on' }),
    }).catch(() => null);
    const datos = await r?.json().catch(() => null);
    if (r?.ok) setCodigo(datos.codigo);
    else setAviso([datos?.message].flat()[0] ?? 'No se pudo enviar');
  }

  if (codigo) {
    return (
      <div className="tarjeta mt-6 p-5" role="status">
        <p className="font-semibold">Reserva enviada. Tu código es <span className="tracking-widest">{codigo}</span></p>
        <p className="text-sm text-neutral-600">El negocio te confirmará por WhatsApp.</p>
      </div>
    );
  }
  return (
    <details className="tarjeta mt-6 p-5">
      <summary className="flex cursor-pointer items-center gap-2 font-semibold"><CalendarDays className="h-5 w-5 text-vino-700" aria-hidden="true" /> Reservar</summary>
      <form onSubmit={enviar} className="mt-4 grid gap-3 sm:grid-cols-2">
        <input name="nombre" required minLength={2} placeholder="Tu nombre" aria-label="Tu nombre" className="campo" />
        <input name="whatsapp" type="tel" required pattern="9[0-9]{8}" placeholder="Tu WhatsApp" aria-label="Tu WhatsApp" className="campo" />
        <input name="fecha" type="date" required min={hoy} aria-label="Fecha" className="campo" />
        <input name="hora" type="time" aria-label="Hora" className="campo" />
        <textarea name="detalle" required minLength={3} maxLength={300} rows={2} placeholder="¿Qué quieres reservar?" aria-label="Detalle" className="campo sm:col-span-2" />
        <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="acepta" required /> Autorizo compartir mis datos con este negocio.</label>
        {aviso && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{aviso}</p>}
        <button className="boton sm:col-span-2">Enviar reserva</button>
      </form>
    </details>
  );
}
