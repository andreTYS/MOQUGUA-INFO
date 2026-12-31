'use client';

import Link from 'next/link';
import { useState } from 'react';
import { apiJugador, entrarJugador } from '@/lib/jugador';

export function CuentaJugador({ alEntrar, bienvenida }: { alEntrar: () => void; bienvenida: number }) {
  const [nueva, setNueva] = useState(true);
  const [aviso, setAviso] = useState('');

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setAviso('');
    const datos = { whatsapp: f.get('whatsapp'), clave: f.get('clave') };
    try {
      const r = await apiJugador<{ token: string }>(
        nueva ? '/jugadores/registro' : '/jugadores/ingresar',
        nueva ? { ...datos, nombre: f.get('nombre'), acepta: f.get('acepta') === 'on', marketing: f.get('marketing') === 'on' } : datos,
      );
      entrarJugador(r.token);
      alEntrar();
    } catch (error) {
      setAviso((error as Error).message);
    }
  }

  return (
    <form onSubmit={enviar} className="tarjeta space-y-3 p-5">
      <h2 className="text-lg font-semibold">{nueva ? 'Crea tu cuenta y junta puntos' : 'Ingresa a tu cuenta'}</h2>
      {nueva && bienvenida > 0 && <p className="text-sm text-neutral-600">Empiezas con {bienvenida} puntos de regalo.</p>}
      {nueva && <input name="nombre" required minLength={2} maxLength={60} placeholder="Tu nombre" aria-label="Nombre" autoComplete="name" className="campo" />}
      <input name="whatsapp" type="tel" required pattern="9[0-9]{8}" placeholder="WhatsApp (9 dígitos)" aria-label="WhatsApp" autoComplete="tel-national" className="campo" />
      <input name="clave" type="password" required minLength={6} placeholder="Clave (6 o más)" aria-label="Clave" autoComplete={nueva ? 'new-password' : 'current-password'} className="campo" />
      {nueva && (
        <>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="acepta" required /> <span>Acepto las <Link href="/condiciones" className="underline">condiciones</Link> y la <Link href="/privacidad" className="underline">privacidad</Link>.</span></label>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="marketing" /> Quiero recibir ofertas por WhatsApp.</label>
        </>
      )}
      {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
      <button className="boton w-full">{nueva ? 'Crear cuenta' : 'Ingresar'}</button>
      <button type="button" onClick={() => { setNueva(!nueva); setAviso(''); }} className="w-full text-sm font-semibold text-vino-700">{nueva ? 'Ya tengo cuenta' : 'No tengo cuenta'}</button>
    </form>
  );
}
