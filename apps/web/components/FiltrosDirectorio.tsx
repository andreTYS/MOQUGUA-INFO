'use client';

import { useState } from 'react';
import { CATEGORIAS_PRINCIPALES, TAXONOMIA_TERRITORIAL } from '@moqugua/shared';

type Filtros = Record<string, string | undefined>;

export function FiltrosDirectorio({ filtros }: { filtros: Filtros }) {
  const [prov, setProv] = useState(filtros.provinciaSlug ?? '');
  const [cat, setCat] = useState(filtros.categoriaSlug ?? '');
  const distritos = TAXONOMIA_TERRITORIAL.find((p) => p.slug === prov)?.distritos ?? [];
  const subs = CATEGORIAS_PRINCIPALES.find((c) => c.slug === cat)?.subcategorias ?? [];

  return (
    <form action="/directorio" className="space-y-3">
      <input name="q" list="sugerencias-filtro" defaultValue={filtros.q} placeholder="Nombre o servicio" aria-label="Buscar" className="campo" />
      <datalist id="sugerencias-filtro">
        {CATEGORIAS_PRINCIPALES.flatMap((c) => c.subcategorias).map((s) => <option key={s.slug} value={s.nombre} />)}
      </datalist>
      <select name="provinciaSlug" value={prov} onChange={(e) => setProv(e.target.value)} aria-label="Provincia" className="campo">
        <option value="">Toda la región</option>
        {TAXONOMIA_TERRITORIAL.map((p) => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}
      </select>
      {distritos.length > 0 && (
        <select name="distritoSlug" defaultValue={filtros.distritoSlug} aria-label="Distrito" className="campo">
          <option value="">Todos los distritos</option>
          {distritos.map((d) => <option key={d.slug} value={d.slug}>{d.nombre}</option>)}
        </select>
      )}
      <select name="categoriaSlug" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría" className="campo">
        <option value="">Todas las categorías</option>
        {CATEGORIAS_PRINCIPALES.map((c) => <option key={c.slug} value={c.slug}>{c.nombre}</option>)}
      </select>
      {subs.length > 0 && (
        <select name="subcategoriaSlug" defaultValue={filtros.subcategoriaSlug} aria-label="Subcategoría" className="campo">
          <option value="">Todas las subcategorías</option>
          {subs.map((s) => <option key={s.slug} value={s.slug}>{s.nombre}</option>)}
        </select>
      )}
      <select name="calificacion" defaultValue={filtros.calificacion} aria-label="Calificación" className="campo">
        <option value="">Cualquier calificación</option>
        <option value="4">4 estrellas o más</option>
        <option value="3">3 estrellas o más</option>
      </select>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="abierto" value="true" defaultChecked={filtros.abierto === 'true'} /> Abierto ahora</label>
      <button type="submit" className="boton w-full">Aplicar filtros</button>
    </form>
  );
}
