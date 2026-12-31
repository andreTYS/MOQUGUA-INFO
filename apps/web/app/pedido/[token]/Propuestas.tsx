'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck, Star } from 'lucide-react';
import { distrito, subcategoria } from '@/lib/datos';
import { AvisosPedido } from './AvisosPedido';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

interface Pedido {
  subcategoriaSlug: string;
  distritoSlug: string;
  descripcion: string;
  abierto: boolean;
  elegida: string | null;
  propuestas: { id: string; precio: number; mensaje: string; whatsapp: string | null; negocio: { id: string; nombre: string; sello: boolean; nuevo: boolean; promedio: number | null; resenas: number } }[];
}

export function Propuestas({ token }: { token: string }) {
  const [pedido, setPedido] = useState<Pedido>();
  const [aviso, setAviso] = useState('');
  const [copiado, setCopiado] = useState(false);

  const pedir = useCallback(async (ruta = '', method = 'GET') => {
    try {
      const r = await fetch(`${API}/pedidos/${token}${ruta}`, { method, cache: 'no-store' });
      const datos = await r.json();
      if (!r.ok) return setAviso([datos.message].flat()[0]);
      setAviso('');
      setPedido(datos);
    } catch {
      setAviso('Sin conexión. Reintentando…');
    }
  }, [token]);

  // Las propuestas nuevas aparecen solas mientras la página está abierta.
  useEffect(() => {
    void pedir();
    const cada = setInterval(() => void pedir(), 15000);
    return () => clearInterval(cada);
  }, [pedir]);

  if (!pedido) return <p className="tarjeta p-5 text-sm" role="status">{aviso || 'Cargando…'}</p>;
  const { abierto, elegida, propuestas } = pedido;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-vino-900">{subcategoria(pedido.subcategoriaSlug)?.nombre} en {distrito(pedido.distritoSlug)?.nombre}</h1>
        <p className="mt-1 text-sm text-neutral-600">{pedido.descripcion}</p>
      </div>
      {abierto && (
        <div className="tarjeta p-4 text-sm" role="status">
          <p className="font-semibold">{propuestas.length ? `${propuestas.length} ${propuestas.length === 1 ? 'propuesta' : 'propuestas'}. Elige la que quieras.` : 'Esperando propuestas…'}</p>
          <p className="text-neutral-600">Guarda este enlace para volver: aquí llegan los precios.</p>
          <button type="button" onClick={() => navigator.clipboard.writeText(location.href).then(() => setCopiado(true))} className="mt-2 font-semibold text-vino-700">{copiado ? 'Enlace copiado' : 'Copiar enlace'}</button>
        </div>
      )}
      {abierto && <AvisosPedido token={token} />}
      {!abierto && !elegida && <p className="tarjeta p-4 text-sm">Este pedido está cerrado.</p>}
      {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
      <ul className="space-y-3">
        {propuestas.filter((p) => abierto || p.id === elegida).map((p) => (
          <li key={p.id} className="tarjeta p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                {p.negocio.nuevo ? <p className="font-semibold">{p.negocio.nombre}</p> : <Link href={`/proveedores/${p.negocio.id}`} className="font-semibold underline-offset-2 hover:underline">{p.negocio.nombre}</Link>}
                <p className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  {p.negocio.nuevo && <span className="font-semibold text-sol-500">Nuevo, sin verificar</span>}
                  {p.negocio.sello && <span className="flex items-center gap-1 text-olivo-600"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Verificado</span>}
                  {p.negocio.promedio ? <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5" aria-hidden="true" /> {p.negocio.promedio} ({p.negocio.resenas})</span> : <span>Sin reseñas todavía</span>}
                </p>
              </div>
              <p className="shrink-0 font-display text-2xl font-semibold text-vino-900">S/ {p.precio}</p>
            </div>
            <p className="mt-2 text-sm whitespace-pre-line">{p.mensaje}</p>
            {p.id === elegida ? (
              <>
                <p className="mt-3 text-sm font-semibold text-olivo-600">Elegiste esta propuesta.</p>
                {p.whatsapp && <a href={`https://wa.me/51${p.whatsapp.replace(/\D/g, '').slice(-9)}?text=${encodeURIComponent(`Hola ${p.negocio.nombre}, elegí tu propuesta de S/ ${p.precio} en moquegua.info: "${pedido.descripcion}"`)}`} target="_blank" rel="noopener noreferrer" className="boton mt-2 w-full">Escribir por WhatsApp</a>}
              </>
            ) : (
              <button type="button" onClick={() => confirm(`¿Elegir a ${p.negocio.nombre} por S/ ${p.precio}? Recibirá tu WhatsApp.`) && pedir(`/elegir/${p.id}`, 'POST')} className="boton mt-3 w-full">Elegir</button>
            )}
          </li>
        ))}
      </ul>
      {abierto && <button type="button" onClick={() => confirm('¿Cerrar el pedido? Ya no llegarán propuestas.') && pedir('/cerrar', 'POST')} className="w-full text-sm text-neutral-500">Ya no lo necesito</button>}
    </div>
  );
}
