'use client';

import { useMemo, useState } from 'react';
import { TAXONOMIA_TERRITORIAL, type Coordenada, type LineaTransporte } from '@moqugua/shared';
import { MapaLineas } from '@/components/MapaLineas';
import { borrarLinea, guardarLinea } from '../../acciones';

const NUEVA = { nombre: '', color: '#d91a50', provinciaSlug: TAXONOMIA_TERRITORIAL[0].slug, pasaje: '', horario: '', idaYVuelta: true };

export function EditorLineas({ lineas }: { lineas: LineaTransporte[] }) {
  const [id, setId] = useState<string | null>(null);
  const [datos, setDatos] = useState(NUEVA);
  const [puntos, setPuntos] = useState<Coordenada[]>([]);
  const [encuadre, setEncuadre] = useState<Coordenada[]>();
  const [aviso, setAviso] = useState('');

  const trazos = useMemo(() => [{ puntos, color: datos.color }], [puntos, datos.color]);
  const marcas = useMemo(() => puntos.map((punto, n) => ({ punto, texto: `Punto ${n + 1}`, color: datos.color })), [puntos, datos.color]);
  const cambiar = (c: Partial<typeof NUEVA>) => setDatos((d) => ({ ...d, ...c }));
  const limpiar = () => { setId(null); setDatos(NUEVA); setPuntos([]); };

  function editar(l: LineaTransporte) {
    setId(l.id);
    setDatos({ nombre: l.nombre, color: l.color, provinciaSlug: l.provinciaSlug, pasaje: l.pasaje ?? '', horario: l.horario ?? '', idaYVuelta: l.idaYVuelta });
    setPuntos(l.recorrido);
    setEncuadre(l.recorrido);
    setAviso('');
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (puntos.length < 2) return setAviso('Marca al menos 2 puntos en el mapa.');
    const bien = await guardarLinea(id, { ...datos, recorrido: puntos });
    setAviso(bien ? 'Guardada.' : 'No se pudo guardar: revisa los datos.');
    if (bien) limpiar();
  }

  return (
    <div className="mt-4 space-y-4">
      <MapaLineas trazos={trazos} marcas={marcas} encuadre={encuadre} alTocar={(p) => setPuntos((l) => [...l, p])} />
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setPuntos((l) => l.slice(0, -1))} disabled={!puntos.length} className="boton-suave">Deshacer punto</button>
        <button type="button" onClick={limpiar} className="boton-suave">Nueva línea</button>
        <span className="text-sm text-neutral-500">{puntos.length} puntos</span>
      </div>
      <form onSubmit={guardar} className="tarjeta grid gap-3 p-4 sm:grid-cols-2">
        <input value={datos.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} required minLength={2} placeholder="Nombre (ej. Línea 3 – San Antonio)" aria-label="Nombre" className="campo" />
        <select value={datos.provinciaSlug} onChange={(e) => cambiar({ provinciaSlug: e.target.value })} aria-label="Provincia" className="campo">{TAXONOMIA_TERRITORIAL.map((p) => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}</select>
        <input value={datos.pasaje} onChange={(e) => cambiar({ pasaje: e.target.value })} placeholder="Pasaje (S/ 1.00)" aria-label="Pasaje" className="campo" />
        <input value={datos.horario} onChange={(e) => cambiar({ horario: e.target.value })} placeholder="Horario (5:00 a 22:00)" aria-label="Horario" className="campo" />
        <label className="flex items-center gap-2 text-sm">Color <input type="color" value={datos.color} onChange={(e) => cambiar({ color: e.target.value })} className="h-10 w-16" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={datos.idaYVuelta} onChange={(e) => cambiar({ idaYVuelta: e.target.checked })} /> Regresa por el mismo recorrido</label>
        <button className="boton sm:col-span-2">{id ? 'Guardar cambios' : 'Crear línea'}</button>
        {aviso && <p role="status" className="text-sm sm:col-span-2">{aviso}</p>}
      </form>
      <ul className="tarjeta divide-y divide-arena-200">
        {lineas.map((l) => (
          <li key={l.id} className="flex items-center gap-3 p-4 text-sm">
            <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: l.color }} />
            <span className="flex-1 font-semibold">{l.nombre}</span>
            <button type="button" onClick={() => editar(l)} className="font-semibold text-vino-700">Editar</button>
            <button type="button" onClick={() => { if (confirm(`¿Eliminar ${l.nombre}?`)) void borrarLinea(l.id); }} className="font-semibold text-red-700">Eliminar</button>
          </li>
        ))}
        {lineas.length === 0 && <li className="p-4 text-sm text-neutral-500">Todavía no hay líneas.</li>}
      </ul>
    </div>
  );
}
