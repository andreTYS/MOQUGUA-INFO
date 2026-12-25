'use client';

import { useActionState } from 'react';
import { iniciar2fa } from '../../acciones';

export function Activar({ confirmar }: { confirmar: (f: FormData) => Promise<void> }) {
  const [datos, iniciar, cargando] = useActionState(iniciar2fa, null);
  if (!datos) {
    return <form action={iniciar}><button disabled={cargando} className="boton">Activar</button></form>;
  }
  return (
    <div className="space-y-3">
      <p className="text-sm">1. En tu celular abre Google Authenticator (o similar) y escanea este código.</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={datos.qr} alt="Código QR" className="h-52 w-52" />
      <p className="text-sm break-all">Si no puedes escanear, escribe la clave: <strong>{datos.secreto}</strong></p>
      <p className="text-sm">2. Escribe el código de 6 números que te muestra.</p>
      <form action={confirmar} className="flex gap-2">
        <input type="hidden" name="activar" value="true" />
        <input name="codigo" required inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" aria-label="Código" className="campo !w-32" />
        <button className="boton">Confirmar</button>
      </form>
    </div>
  );
}
