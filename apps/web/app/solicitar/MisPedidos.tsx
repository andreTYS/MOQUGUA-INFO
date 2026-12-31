'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// El enlace de cada pedido se recuerda en este teléfono (no hay cuenta).
const CLAVE = 'mis-pedidos';
const leer = (): { token: string; fecha: string }[] => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
  } catch {
    return [];
  }
};

export function guardarPedido(token: string) {
  localStorage.setItem(CLAVE, JSON.stringify([{ token, fecha: new Date().toLocaleDateString('es-PE') }, ...leer()].slice(0, 5)));
}

export function MisPedidos() {
  const [lista, setLista] = useState<{ token: string; fecha: string }[]>([]);
  useEffect(() => setLista(leer()), []);
  if (!lista.length) return null;
  return (
    <div className="tarjeta mb-5 p-4 text-sm">
      <p className="font-semibold">Mis pedidos</p>
      <ul className="mt-2 space-y-1">
        {lista.map((p) => <li key={p.token}><Link href={`/pedido/${p.token}`} className="font-semibold text-vino-700">Ver propuestas del pedido del {p.fecha} →</Link></li>)}
      </ul>
    </div>
  );
}
