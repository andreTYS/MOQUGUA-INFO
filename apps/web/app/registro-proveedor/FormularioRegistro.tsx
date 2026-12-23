'use client';

import { useState } from 'react';
import { TAXONOMIA_TERRITORIAL, CATEGORIAS_PRINCIPALES } from '@moqugua/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export function FormularioRegistro() {
  const [provinciaSlug, setProvinciaSlug] = useState(TAXONOMIA_TERRITORIAL[0].slug);
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok' | 'error'>('idle');

  const distritos = TAXONOMIA_TERRITORIAL.find((p) => p.slug === provinciaSlug)?.distritos ?? [];

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado('enviando');
    const form = new FormData(e.currentTarget);
    const whatsapp = String(form.get('whatsapp') ?? '');

    try {
      const res = await fetch(`${API_URL}/proveedores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razonSocialONombre: form.get('razonSocialONombre'),
          categoriaSlug: form.get('categoriaSlug'),
          provinciaSlug: form.get('provinciaSlug'),
          distritoSlug: form.get('distritoSlug'),
          descripcion: form.get('descripcion'),
          contacto: whatsapp ? { whatsapp } : {},
        }),
      });
      setEstado(res.ok ? 'ok' : 'error');
    } catch {
      setEstado('error');
    }
  }

  if (estado === 'ok') {
    return (
      <p className="rounded-lg bg-emerald-50 p-4 text-emerald-800">
        ¡Listo! Tu negocio quedó registrado y en revisión. Te avisaremos por WhatsApp cuando esté publicado
        en el directorio.
      </p>
    );
  }

  return (
    <form onSubmit={enviar} className="mt-6 space-y-4">
      <div>
        <label className="block text-sm font-medium">Nombre del negocio / oficio</label>
        <input name="razonSocialONombre" required className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2" />
      </div>

      <div>
        <label className="block text-sm font-medium">Categoría</label>
        <select name="categoriaSlug" required className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2">
          {CATEGORIAS_PRINCIPALES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Provincia</label>
          <select
            name="provinciaSlug"
            value={provinciaSlug}
            onChange={(e) => setProvinciaSlug(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
          >
            {TAXONOMIA_TERRITORIAL.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Distrito</label>
          <select name="distritoSlug" required className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2">
            {distritos.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">WhatsApp de contacto</label>
        <input name="whatsapp" placeholder="+51 9XXXXXXXX" className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2" />
      </div>

      <div>
        <label className="block text-sm font-medium">Descripción breve</label>
        <textarea name="descripcion" rows={3} className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2" />
      </div>

      <button
        type="submit"
        disabled={estado === 'enviando'}
        className="rounded-lg bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
      >
        {estado === 'enviando' ? 'Enviando...' : 'Registrar negocio gratis'}
      </button>
      {estado === 'error' && <p className="text-sm text-red-600">Hubo un error. Intenta de nuevo.</p>}
    </form>
  );
}
