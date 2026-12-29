'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';

export interface Resena { id: string; nombre: string; estrellas: number; comentario: string; respuesta?: string | null }

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

function Estrellas({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= n ? 'fill-sol-500 text-sol-500' : 'text-neutral-300'}`} aria-hidden="true" />)}
    </span>
  );
}

export function Resenas({ proveedorId, lista }: { proveedorId: string; lista: Resena[] }) {
  const [estrellas, setEstrellas] = useState(0);
  const [aviso, setAviso] = useState('');
  const [enviado, setEnviado] = useState(false);
  const promedio = lista.length ? lista.reduce((s, r) => s + r.estrellas, 0) / lista.length : 0;

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!estrellas) return setAviso('Toca las estrellas para calificar.');
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch(`${API}/proveedores/${proveedorId}/resenas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estrellas, nombre: f.get('nombre'), comentario: f.get('comentario'), aceptaPrivacidad: f.get('privacidad') === 'on' }),
      });
      if (!res.ok) return setAviso(res.status === 429 ? 'Enviaste muchas reseñas; intenta más tarde.' : 'No se pudo enviar. Revisa los datos.');
      setEnviado(true);
    } catch {
      setAviso('Sin conexión. Inténtalo de nuevo.');
    }
  }

  return (
    <section className="tarjeta mt-6 p-5 md:p-8">
      <h2 className="text-xl font-semibold text-vino-900">Reseñas</h2>
      {lista.length > 0 ? (
        <p className="mt-2 flex items-center gap-2 text-sm"><Estrellas n={Math.round(promedio)} /> {promedio.toFixed(1)} · {lista.length} reseña(s)</p>
      ) : <p className="mt-2 text-sm text-neutral-600">Todavía no hay reseñas.</p>}
      <ul className="mt-4 space-y-4">
        {lista.map((r) => (
          <li key={r.id} className="border-t border-arena-200 pt-4">
            <Estrellas n={r.estrellas} />
            <p className="mt-1 text-sm whitespace-pre-line">{r.comentario}</p>
            <p className="mt-1 text-xs text-neutral-500">{r.nombre}</p>
            {r.respuesta && <p className="mt-2 rounded-xl bg-arena-100 p-3 text-sm whitespace-pre-line"><span className="font-semibold">Respuesta del negocio: </span>{r.respuesta}</p>}
          </li>
        ))}
      </ul>
      {enviado ? (
        <p role="status" className="mt-6 rounded-xl bg-olivo-600/10 p-4 text-sm text-olivo-600">Gracias. Tu reseña aparecerá cuando sea aprobada.</p>
      ) : (
        <form onSubmit={enviar} className="mt-6 space-y-3 border-t border-arena-200 pt-5">
          <div className="flex gap-1" role="radiogroup" aria-label="Tu calificación">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" role="radio" aria-checked={estrellas === i} aria-label={`${i} estrellas`} onClick={() => setEstrellas(i)} className="p-1.5">
                <Star className={`h-7 w-7 ${i <= estrellas ? 'fill-sol-500 text-sol-500' : 'text-neutral-300'}`} aria-hidden="true" />
              </button>
            ))}
          </div>
          <input name="nombre" required minLength={2} maxLength={60} placeholder="Tu nombre" aria-label="Tu nombre" className="campo" />
          <textarea name="comentario" required minLength={5} maxLength={600} rows={3} placeholder="¿Cómo fue la atención?" aria-label="Comentario" className="campo" />
          <label className="flex items-start gap-2 text-xs text-neutral-600"><input type="checkbox" name="privacidad" required /> <span>Acepto la <Link href="/privacidad" className="underline">política de privacidad</Link>.</span></label>
          {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
          <button className="boton">Enviar reseña</button>
        </form>
      )}
    </section>
  );
}
