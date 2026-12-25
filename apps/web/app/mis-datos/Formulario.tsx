'use client';

import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function Formulario() {
  const [aviso, setAviso] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const texto = (k: string) => String(f.get(k) ?? '').trim();
    try {
      const res = await fetch(`${API}/solicitudes-arco`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: texto('nombre'), contacto: texto('contacto'), tipo: texto('tipo'), detalle: texto('detalle') || undefined }),
      });
      setAviso(res.ok ? 'ok' : res.status === 429 ? 'Demasiados envíos. Intenta más tarde.' : 'No se pudo enviar. Revisa los datos.');
    } catch {
      setAviso('Sin conexión. Inténtalo de nuevo.');
    }
  }

  if (aviso === 'ok') return <p role="status" className="tarjeta mt-6 p-6">Recibimos tu solicitud. Te responderemos al contacto que dejaste.</p>;
  return (
    <form onSubmit={enviar} className="tarjeta mt-6 space-y-3 p-6">
      <select name="tipo" aria-label="Qué necesitas" className="campo">
        <option value="acceso">Saber qué datos míos tienen</option>
        <option value="rectificacion">Corregir mis datos</option>
        <option value="cancelacion">Borrar mis datos</option>
        <option value="oposicion">Que dejen de usarlos (baja)</option>
      </select>
      <input name="nombre" required minLength={2} maxLength={80} placeholder="Tu nombre" aria-label="Tu nombre" className="campo" />
      <input name="contacto" required minLength={6} maxLength={120} placeholder="Correo o WhatsApp" aria-label="Correo o WhatsApp" className="campo" />
      <textarea name="detalle" maxLength={600} rows={3} placeholder="Detalle (por ejemplo, el nombre del negocio)" aria-label="Detalle" className="campo" />
      <button className="boton w-full">Enviar solicitud</button>
      {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
    </form>
  );
}
