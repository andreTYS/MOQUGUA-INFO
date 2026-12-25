'use client';

import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function ReportarDato({ proveedorId }: { proveedorId: string }) {
  const [aviso, setAviso] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch(`${API}/proveedores/${proveedorId}/reportes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo: f.get('motivo'), detalle: String(f.get('detalle') ?? '') || undefined }),
      });
      setAviso(res.ok ? 'ok' : res.status === 429 ? 'Ya enviaste varios avisos. Intenta más tarde.' : 'No se pudo enviar.');
    } catch {
      setAviso('Sin conexión. Inténtalo de nuevo.');
    }
  }

  return (
    <details className="mt-6 text-sm">
      <summary className="cursor-pointer font-semibold text-neutral-500">Reportar un dato desactualizado</summary>
      {aviso === 'ok' ? (
        <p role="status" className="mt-3">Gracias, lo revisaremos.</p>
      ) : (
        <form onSubmit={enviar} className="tarjeta mt-3 max-w-md space-y-3 p-4">
          <select name="motivo" aria-label="Qué está mal" className="campo">
            <option value="cerrado">El negocio ya no existe o cerró</option>
            <option value="telefono">El teléfono o WhatsApp no funciona</option>
            <option value="direccion">La dirección está mal</option>
            <option value="horario">El horario está mal</option>
            <option value="otro">Otro problema</option>
          </select>
          <textarea name="detalle" maxLength={400} rows={2} placeholder="Detalle (opcional)" aria-label="Detalle" className="campo" />
          <button className="boton-suave">Enviar aviso</button>
          {aviso && <p role="alert" className="text-red-700">{aviso}</p>}
        </form>
      )}
    </details>
  );
}
